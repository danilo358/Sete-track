'use client';

import React, { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { KpiCards } from '@/components/KpiCards';
import { ProgressBar } from '@/components/ProgressBar';
import { ConfigModal } from '@/components/ConfigModal';
import { ReconciliationTable } from '@/components/ReconciliationTable';
import { CredentialsState, ConciliatedAluno, ReconciliationSummary, SeteAluno } from '@/types';
import { normalizeCpf, formatCpf, chunkArray } from '@/lib/utils';
import { RefreshCw, Play, AlertCircle, Info } from 'lucide-react';

export default function Home() {
  // Estado de credenciais
  const [credentials, setCredentials] = useState<CredentialsState>({
    seteToken: '',
    tracklandEmail: '',
    tracklandPassword: '',
    tracklandOperatorId: '1',
  });

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Connection & Flow State
  const [seteStatus, setSeteStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [tracklandStatus, setTracklandStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0, message: '' });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Reconciliation Results State
  const [reconciliationData, setReconciliationData] = useState<ConciliatedAluno[]>([]);
  const [summary, setSummary] = useState<ReconciliationSummary>({
    totalSete: 0,
    totalTrackland: 0,
    matchedCount: 0,
    unmatchedCount: 0,
  });

  // Salvar credenciais no localStorage para facilidade durante a sessão
  useEffect(() => {
    const saved = localStorage.getItem('saj_credentials');
    if (saved) {
      try {
        setCredentials(JSON.parse(saved));
      } catch (e) {
        console.error('Erro ao ler credenciais do localStorage', e);
      }
    }
  }, []);

  const handleSaveCredentials = (newCreds: CredentialsState) => {
    setCredentials(newCreds);
    localStorage.setItem('saj_credentials', JSON.stringify(newCreds));
  };

  // Fluxo Principal de Conciliação
  const runReconciliation = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    setSeteStatus('idle');
    setTracklandStatus('idle');
    setProgress({ current: 0, total: 0, message: 'Iniciando conciliação...' });

    try {
      // Step 1: Carregar Alunos do SETE FNDE
      setProgress({ current: 0, total: 0, message: 'Buscando base de alunos do SETE (FNDE)...' });

      const seteHeaders: Record<string, string> = {};
      if (credentials.seteToken) {
        seteHeaders['authorization'] = credentials.seteToken;
      }
      if (credentials.seteCookie) {
        seteHeaders['x-sete-cookie'] = credentials.seteCookie;
      }

      // 1. Chamar a API Proxy do Next.js
      const seteRes = await fetch('/api/sete/alunos', { headers: seteHeaders });
      const seteData = await seteRes.json();
      
      if (!seteRes.ok) {
        setSeteStatus('error');
        throw new Error(seteData.error || 'Falha ao buscar dados do SETE FNDE via API Proxy.');
      }

      setSeteStatus('success');
      const seteAlunos: SeteAluno[] = seteData.alunos || [];

      // Criar Map O(1) indexado por CPF normalizado
      const seteCpfMap = new Map<string, SeteAluno>();
      seteAlunos.forEach(aluno => {
        if (aluno.cpf) {
          seteCpfMap.set(aluno.cpf, aluno);
        }
      });

      // Step 2: Autenticação no Trackland
      setProgress({ current: 0, total: 0, message: 'Autenticando no Trackland...' });

      const loginRes = await fetch('/api/trackland/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: credentials.tracklandEmail,
          password: credentials.tracklandPassword,
        }),
      });

      if (!loginRes.ok) {
        const loginErr = await loginRes.json();
        setTracklandStatus('error');
        throw new Error(loginErr.error || 'Falha na autenticação com o Trackland.');
      }

      const loginData = await loginRes.json();
      setTracklandStatus('success');
      const accessToken = loginData.accessToken;

      // Step 3: Buscar Listagem de Solicitações do Trackland
      setProgress({ current: 0, total: 0, message: 'Buscando lista de solicitações do Trackland...' });

      const solicitacoesListRes = await fetch('/api/trackland/solicitacoes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: accessToken,
          operatorId: credentials.tracklandOperatorId,
        }),
      });

      if (!solicitacoesListRes.ok) {
        const solErr = await solicitacoesListRes.json();
        throw new Error(solErr.error || 'Falha ao obter lista de solicitações do Trackland.');
      }

      const listData = await solicitacoesListRes.json();
      const rows = listData.rows || [];
      const totalSolicitacoes = rows.length;

      if (totalSolicitacoes === 0) {
        setProgress({ current: 0, total: 0, message: 'Nenhuma solicitação encontrada no Trackland.' });
        setIsLoading(false);
        return;
      }

      // Step 4: Processar Detalhes em Lotes Concorrentes (Batches de 15)
      const batchSize = 15;
      const chunks = chunkArray(rows.map((r: any) => r.id), batchSize);
      let processedCount = 0;
      const allDetails: any[] = [];

      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        setProgress({
          current: processedCount,
          total: totalSolicitacoes,
          message: `Buscando detalhes do lote ${i + 1} de ${chunks.length} (${processedCount}/${totalSolicitacoes} solicitações)...`,
        });

        const batchRes = await fetch('/api/trackland/solicitacoes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token: accessToken,
            operatorId: credentials.tracklandOperatorId,
            idList: chunk,
          }),
        });

        if (batchRes.ok) {
          const batchData = await batchRes.json();
          if (batchData.details) {
            allDetails.push(...batchData.details);
          }
        }

        processedCount += chunk.length;
        // Pequena pausa assíncrona entre lotes para estabilidade
        await new Promise((resolve) => setTimeout(resolve, 50));
      }

      setProgress({
        current: totalSolicitacoes,
        total: totalSolicitacoes,
        message: 'Cruzando informações e gerando relatórios de conciliação...',
      });

      // Step 5: Cruzamento de Dados (O(1) por CPF)
      let matchedCount = 0;
      let unmatchedCount = 0;

      const finalResults: ConciliatedAluno[] = allDetails.map((detail) => {
        const reqObj = detail.request || detail.solicitacao || {};
        const rawCpf = reqObj.cpf || detail.cpf || '';
        const cleanCpf = normalizeCpf(rawCpf);
        const nameTrackland = reqObj.name || reqObj.nome || detail.name || 'Sem Nome';
        const schoolTrackland = reqObj.schoolName || reqObj.escola || detail.schoolName || 'N/A';
        const statusTrackland = reqObj.status || detail.status || 'in_review';

        // Busca instantânea em O(1) no Set/Map do SETE FNDE
        const seteMatch = seteCpfMap.get(cleanCpf);
        const isMatch = !!seteMatch;

        if (isMatch) matchedCount++;
        else unmatchedCount++;

        return {
          idTrackland: detail.id,
          cpfClean: cleanCpf,
          cpfFormatted: formatCpf(cleanCpf),
          nameTrackland,
          nameSete: seteMatch?.nome || undefined,
          schoolTrackland,
          schoolSete: seteMatch?.escola || undefined,
          statusTrackland,
          matchStatus: isMatch ? 'FOUND_BOTH' : 'ONLY_TRACKLAND',
          seteData: seteMatch,
          tracklandData: detail,
        };
      });

      setReconciliationData(finalResults);
      setSummary({
        totalSete: seteAlunos.length,
        totalTrackland: totalSolicitacoes,
        matchedCount,
        unmatchedCount,
      });

    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Ocorreu um erro durante o processo de conciliação.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-gray-100 flex flex-col">
      {/* Header Fixo */}
      <Header
        credentials={credentials}
        onOpenModal={() => setIsModalOpen(true)}
        onStartReconciliation={runReconciliation}
        isLoading={isLoading}
        seteStatus={seteStatus}
        tracklandStatus={tracklandStatus}
      />

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Banner de Boas-vindas / Instruções */}
        {reconciliationData.length === 0 && !isLoading && !errorMessage && (
          <div className="p-6 rounded-2xl bg-surface border border-border shadow-xl flex flex-col sm:flex-row items-start gap-4">
            <div className="p-3 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20">
              <Info className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold text-gray-100 mb-1">
                Painel de Conciliação Automática (SETE FNDE vs Trackland)
              </h2>
              <p className="text-sm text-gray-400 leading-relaxed">
                Este sistema realiza o cruzamento em alta velocidade de mais de 2.000 alunos do SETE (FNDE) com as solicitações pendentes do aplicativo Trackland via CPF em $O(1)$.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="text-xs font-semibold px-3.5 py-2 rounded-lg bg-surface-hover border border-border text-gray-200 hover:border-gray-500 transition-all"
                >
                  1. Configurar Credenciais
                </button>
                <button
                  onClick={runReconciliation}
                  className="text-xs font-semibold px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-500 text-white transition-all shadow-md flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  2. Iniciar Conciliação
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mensagem de Erro */}
        {errorMessage && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            <div className="text-sm font-medium">{errorMessage}</div>
          </div>
        )}

        {/* Barra de Progresso durante a busca em Lote */}
        {isLoading && (
          <ProgressBar
            current={progress.current}
            total={progress.total}
            message={progress.message}
          />
        )}

        {/* Cards com Métricas KPI */}
        <KpiCards summary={summary} />

        {/* Tabela Interativa de Alunos Conciliados */}
        {reconciliationData.length > 0 && (
          <ReconciliationTable data={reconciliationData} />
        )}
      </main>

      {/* Modal de Configuração de Credenciais */}
      <ConfigModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        credentials={credentials}
        onSave={handleSaveCredentials}
      />
    </div>
  );
}
