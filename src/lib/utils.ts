/**
 * Remove qualquer caractere não numérico de uma string (pontos, traços, espaços, barras)
 */
export function normalizeCpf(cpf: string | undefined | null): string {
  if (!cpf) return '';
  return String(cpf).replace(/\D/g, '').trim();
}

/**
 * Formata um CPF numérico de 11 dígitos para o formato XXX.XXX.XXX-XX
 */
export function formatCpf(cpf: string | undefined | null): string {
  const clean = normalizeCpf(cpf);
  if (!clean || clean.length !== 11) return clean || 'N/A';
  return clean.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

/**
 * Helper para dividir uma lista em partes (chunks) para processamento em lotes concorrentes
 */
export function chunkArray<T>(array: T[], chunkSize: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += chunkSize) {
    chunks.push(array.slice(i, i + chunkSize));
  }
  return chunks;
}
