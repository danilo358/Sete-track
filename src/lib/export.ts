import { ConciliatedAluno } from '@/types';
import * as XLSX from 'xlsx';

export function exportToCSV(data: ConciliatedAluno[], filename = 'conciliacao_alunos_sete_trackland.csv') {
  if (!data || data.length === 0) return;

  const headers = [
    'Status Conciliação',
    'CPF',
    'Nome Trackland',
    'Nome SETE',
    'Escola Trackland',
    'Escola SETE',
    'Status Trackland',
    'ID Solicitação Trackland',
    'ID Aluno SETE'
  ];

  const rows = data.map(item => [
    item.matchStatus === 'FOUND_BOTH' ? 'Encontrado em Ambos' : 'Apenas no Trackland',
    `"${item.cpfFormatted}"`,
    `"${(item.nameTrackland || '').replace(/"/g, '""')}"`,
    `"${(item.nameSete || '').replace(/"/g, '""')}"`,
    `"${(item.schoolTrackland || '').replace(/"/g, '""')}"`,
    `"${(item.schoolSete || '').replace(/"/g, '""')}"`,
    `"${(item.statusTrackland || '').replace(/"/g, '""')}"`,
    item.idTrackland,
    item.seteData?.id_aluno || ''
  ]);

  const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map(r => r.join(';'))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportToExcel(data: ConciliatedAluno[], filename = 'conciliacao_alunos_sete_trackland.xlsx') {
  if (!data || data.length === 0) return;

  const exportRows = data.map(item => ({
    'Status Conciliação': item.matchStatus === 'FOUND_BOTH' ? 'Encontrado em Ambos' : 'Apenas no Trackland',
    'CPF': item.cpfFormatted,
    'Nome (Trackland)': item.nameTrackland || '',
    'Nome (SETE)': item.nameSete || 'Não Cadastrado',
    'Escola (Trackland)': item.schoolTrackland || '',
    'Escola (SETE)': item.schoolSete || 'N/A',
    'Status no Trackland': item.statusTrackland || '',
    'ID Solicitação Trackland': item.idTrackland,
    'ID Aluno SETE': item.seteData?.id_aluno || 'N/A'
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Alunos Conciliados');
  XLSX.writeFile(workbook, filename);
}
