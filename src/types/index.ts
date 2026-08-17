export interface SeteAluno {
  id_aluno?: number | string;
  nome: string;
  cpf: string; // normalizado sem pontos/traços
  cpf_original?: string;
  escola?: string;
  rota?: string;
  ativo?: boolean | string;
  [key: string]: any;
}

export interface TracklandSolicitacaoRow {
  id: number | string;
  [key: string]: any;
}

export interface TracklandSolicitacaoDetail {
  id: number | string;
  request?: {
    cpf?: string;
    name?: string;
    schoolName?: string;
    status?: string;
    [key: string]: any;
  };
  [key: string]: any;
}

export interface ConciliatedAluno {
  idTrackland: number | string;
  cpfClean: string;
  cpfFormatted: string;
  nameTrackland: string;
  nameSete?: string;
  schoolTrackland?: string;
  schoolSete?: string;
  statusTrackland: string;
  matchStatus: 'FOUND_BOTH' | 'ONLY_TRACKLAND';
  seteData?: SeteAluno;
  tracklandData?: TracklandSolicitacaoDetail;
}

export interface CredentialsState {
  seteToken: string;
  seteCookie?: string;
  tracklandEmail: string;
  tracklandPassword: string;
  tracklandOperatorId: string;
}

export interface ReconciliationSummary {
  totalSete: number;
  totalTrackland: number;
  matchedCount: number;
  unmatchedCount: number;
}
