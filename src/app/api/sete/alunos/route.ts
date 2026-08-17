import { NextRequest, NextResponse } from 'next/server';
import { normalizeCpf } from '@/lib/utils';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization') || process.env.SETE_AUTHORIZATION_TOKEN;

    if (!authHeader) {
      return NextResponse.json(
        { error: 'Header de Autorização do SETE FNDE não informado. Forneça o token nas configurações ou no arquivo .env.local' },
        { status: 401 }
      );
    }

    const seteUrl = 'https://www.fnde.gov.br/seteapi/alunos/2928703';

    const headers: Record<string, string> = {
      'Accept': 'application/json, text/plain, */*',
      'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
      'Authorization': authHeader,
      'Cache-Control': 'no-cache',
      'Pragma': 'no-cache',
      'Referer': 'https://www.fnde.gov.br/sete/src/renderer/dashboard.html',
      'Origin': 'https://www.fnde.gov.br',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36',
    };

    // Suporte a repasse do Cookie de sessão caso o usuário forneça o cabeçalho Cookie ou x-sete-cookie
    const cookieHeader = request.headers.get('x-sete-cookie') || request.headers.get('cookie');
    if (cookieHeader) {
      headers['cookie'] = cookieHeader;
    }

    const response = await fetch(seteUrl, {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json(
        { error: `Erro na API do SETE FNDE (${response.status}): ${errText}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    const rawList = Array.isArray(data)
      ? data
      : Array.isArray(data.data)
      ? data.data
      : Array.isArray(data.alunos)
      ? data.alunos
      : Array.isArray(data.result)
      ? data.result
      : [];

    // Normalização dos CPFs do SETE para resposta rápida
    const normalizedAlunos = rawList.map((aluno: any) => {
      const rawCpf = aluno.cpf || aluno.CPF || '';
      return {
        ...aluno,
        cpf_original: rawCpf,
        cpf: normalizeCpf(rawCpf),
        nome: aluno.nome || aluno.NOME || aluno.nome_aluno || '',
        escola: aluno.escola || aluno.ESC_NOME || aluno.nome_escola || '',
        id_aluno: aluno.id_aluno || aluno.ID_ALUNOS || aluno.id || '',
      };
    });

    return NextResponse.json({
      success: true,
      total: normalizedAlunos.length,
      alunos: normalizedAlunos,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro interno ao conectar à API do SETE FNDE' },
      { status: 500 }
    );
  }
}
