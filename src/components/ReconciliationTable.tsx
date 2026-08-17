'use client';

import React, { useState, useMemo } from 'react';
import {
  Search,
  CheckCircle2,
  AlertCircle,
  Download,
  FileSpreadsheet,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Filter,
  Copy,
  Check
} from 'lucide-react';
import { ConciliatedAluno } from '@/types';
import { exportToCSV, exportToExcel } from '@/lib/export';

interface ReconciliationTableProps {
  data: ConciliatedAluno[];
}

export function ReconciliationTable({ data }: ReconciliationTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMatch, setFilterMatch] = useState<'ALL' | 'MATCH' | 'NO_MATCH'>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);
  const [copiedId, setCopiedId] = useState<string | number | null>(null);

  // Lista única de status presentes no Trackland para o dropdown
  const uniqueStatuses = useMemo(() => {
    const statuses = new Set<string>();
    data.forEach(item => {
      if (item.statusTrackland) statuses.add(item.statusTrackland);
    });
    return Array.from(statuses);
  }, [data]);

  // Filtragem dos dados
  const filteredData = useMemo(() => {
    return data.filter(item => {
      // Filtro de Busca (Nome ou CPF)
      const matchesSearch =
        searchTerm === '' ||
        item.nameTrackland.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.nameSete && item.nameSete.toLowerCase().includes(searchTerm.toLowerCase())) ||
        item.cpfClean.includes(searchTerm.replace(/\D/g, '')) ||
        item.cpfFormatted.includes(searchTerm);

      // Filtro por Cruzamento
      const matchesCruzamento =
        filterMatch === 'ALL' ||
        (filterMatch === 'MATCH' && item.matchStatus === 'FOUND_BOTH') ||
        (filterMatch === 'NO_MATCH' && item.matchStatus === 'ONLY_TRACKLAND');

      // Filtro por Status Trackland
      const matchesStatus =
        statusFilter === 'ALL' || item.statusTrackland.toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesCruzamento && matchesStatus;
    });
  }, [data, searchTerm, filterMatch, statusFilter]);

  // Paginação
  const totalPages = Math.ceil(filteredData.length / itemsPerPage) || 1;
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  }, [filteredData, currentPage, itemsPerPage]);

  const handleCopy = (text: string, id: string | number) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="w-full bg-surface border border-border rounded-2xl shadow-xl overflow-hidden">
      {/* Controles de Filtros e Ações de Exportação */}
      <div className="p-5 border-b border-border bg-surface-hover/50 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Busca Global */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por Nome ou CPF..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-4 py-2 bg-gray-900/80 border border-border rounded-xl text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all"
            />
          </div>

          {/* Botões de Exportação */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => exportToCSV(filteredData)}
              disabled={filteredData.length === 0}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface border border-border text-xs font-semibold text-gray-200 hover:bg-gray-800 transition-all disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              Exportar CSV
            </button>
            <button
              onClick={() => exportToExcel(filteredData)}
              disabled={filteredData.length === 0}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface border border-border text-xs font-semibold text-gray-200 hover:bg-gray-800 transition-all disabled:opacity-40"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
              Exportar Excel (.xlsx)
            </button>
          </div>
        </div>

        {/* Filtros Rápidos / Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/50">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-gray-400 font-medium flex items-center gap-1 mr-1">
              <Filter className="w-3.5 h-3.5" /> Cruzamento:
            </span>
            <button
              onClick={() => { setFilterMatch('ALL'); setCurrentPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filterMatch === 'ALL'
                  ? 'bg-brand-600 text-white shadow-md shadow-brand-600/20'
                  : 'bg-surface border border-border text-gray-400 hover:text-white'
              }`}
            >
              Todos ({data.length})
            </button>
            <button
              onClick={() => { setFilterMatch('MATCH'); setCurrentPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                filterMatch === 'MATCH'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                  : 'bg-surface border border-border text-emerald-400/80 hover:text-emerald-400'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Encontrados em Ambos ({data.filter(d => d.matchStatus === 'FOUND_BOTH').length})
            </button>
            <button
              onClick={() => { setFilterMatch('NO_MATCH'); setCurrentPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                filterMatch === 'NO_MATCH'
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-600/20'
                  : 'bg-surface border border-border text-amber-400/80 hover:text-amber-400'
              }`}
            >
              <AlertCircle className="w-3.5 h-3.5" />
              Apenas Trackland ({data.filter(d => d.matchStatus === 'ONLY_TRACKLAND').length})
            </button>
          </div>

          {/* Filtro por Status do Trackland */}
          {uniqueStatuses.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400 font-medium">Status Trackland:</span>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-gray-900 border border-border rounded-lg text-xs text-gray-200 px-3 py-1.5 focus:outline-none focus:border-brand-500"
              >
                <option value="ALL">Todos os Status</option>
                {uniqueStatuses.map(st => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Tabela de Resultados */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-gray-900/90 border-b border-border text-xs uppercase tracking-wider text-gray-400 font-semibold">
              <th className="py-3.5 px-4">Status Cruzamento</th>
              <th className="py-3.5 px-4">CPF</th>
              <th className="py-3.5 px-4">Nome Trackland</th>
              <th className="py-3.5 px-4">Nome SETE (FNDE)</th>
              <th className="py-3.5 px-4">Escola (Trackland vs SETE)</th>
              <th className="py-3.5 px-4">Status Trackland</th>
              <th className="py-3.5 px-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-gray-400">
                  Nenhum aluno encontrado para os filtros selecionados.
                </td>
              </tr>
            ) : (
              paginatedData.map((item) => (
                <tr key={item.idTrackland} className="hover:bg-surface-hover/60 transition-colors">
                  {/* Status Cruzamento Badge */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    {item.matchStatus === 'FOUND_BOTH' ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/20">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Encontrado em Ambos
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gray-800 text-gray-400 text-xs font-medium border border-border">
                        <AlertCircle className="w-3.5 h-3.5" />
                        Apenas Trackland
                      </span>
                    )}
                  </td>

                  {/* CPF */}
                  <td className="py-3.5 px-4 font-mono text-gray-200 font-medium whitespace-nowrap">
                    {item.cpfFormatted}
                  </td>

                  {/* Nome Trackland */}
                  <td className="py-3.5 px-4 font-semibold text-gray-100">
                    {item.nameTrackland}
                  </td>

                  {/* Nome SETE */}
                  <td className="py-3.5 px-4">
                    {item.nameSete ? (
                      <span className="text-emerald-300 font-medium">{item.nameSete}</span>
                    ) : (
                      <span className="text-gray-400 italic">Não encontrado na base</span>
                    )}
                  </td>

                  {/* Escola */}
                  <td className="py-3.5 px-4 text-xs text-gray-300">
                    <div>
                      <span className="text-gray-400">TRK:</span> {item.schoolTrackland || 'N/A'}
                    </div>
                    {item.schoolSete && (
                      <div className="text-cyan-400 mt-0.5">
                        <span className="text-gray-400">SETE:</span> {item.schoolSete}
                      </div>
                    )}
                  </td>

                  {/* Status Solicitação Trackland */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="px-2.5 py-1 rounded-lg bg-gray-800 text-gray-300 text-xs font-mono border border-border">
                      {item.statusTrackland || 'Pendente'}
                    </span>
                  </td>

                  {/* Ações */}
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleCopy(item.cpfClean, item.idTrackland)}
                        title="Copiar CPF limpo"
                        className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-all"
                      >
                        {copiedId === item.idTrackland ? (
                          <Check className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>

                      <a
                        href={`https://deolhonarota.trackland.com.br/admin/solicitacoes/${item.idTrackland}`}
                        target="_blank"
                        rel="noreferrer"
                        title="Abrir solicitação no Trackland"
                        className="p-1.5 rounded-lg text-brand-400 hover:text-brand-300 hover:bg-brand-500/10 transition-all flex items-center gap-1 text-xs font-medium"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Paginação */}
      <div className="p-4 border-t border-border bg-surface-hover/30 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <span>Exibindo {(currentPage - 1) * itemsPerPage + 1} a {Math.min(currentPage * itemsPerPage, filteredData.length)} de {filteredData.length} resultados</span>
          <span>•</span>
          <select
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="bg-gray-900 border border-border rounded text-xs text-gray-300 px-2 py-1"
          >
            <option value={10}>10 por pág</option>
            <option value={25}>25 por pág</option>
            <option value={50}>50 por pág</option>
            <option value={100}>100 por pág</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="p-2 rounded-lg border border-border text-gray-400 hover:text-white hover:bg-gray-800 disabled:opacity-40 transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-semibold text-gray-300">
            Página {currentPage} de {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="p-2 rounded-lg border border-border text-gray-400 hover:text-white hover:bg-gray-800 disabled:opacity-40 transition-all"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
