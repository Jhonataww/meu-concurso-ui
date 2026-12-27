export type TipoAvaliacao =
  | 'CONCURSO_PUBLICO'
  | 'EXAME_NACIONAL'
  | 'VESTIBULAR'
  | 'CERTIFICACAO'
  | 'PROCESSO_SELETIVO'
  | 'OUTRO';

export type StatusConcurso = 'RASCUNHO' | 'PUBLICADO' | 'ENCERRADO' | 'ARQUIVADO';

export const TIPO_AVALIACAO_LABEL: Record<TipoAvaliacao, string> = {
  CONCURSO_PUBLICO: 'Concurso público',
  EXAME_NACIONAL: 'Exame nacional',
  VESTIBULAR: 'Vestibular',
  CERTIFICACAO: 'Certificação',
  PROCESSO_SELETIVO: 'Processo seletivo',
  OUTRO: 'Outro',
};

export interface Concurso {
  id: number;
  referencia: string | null;
  tipo: TipoAvaliacao;
  nome: string;
  sigla: string | null;
  orgao: string | null;
  banca: string | null;
  edital: string | null;
  anoExercicio: number | null;
  anoProva: number;
  dataProva: string | null;
  descricao: string | null;
  urlEdital: string | null;
  status: StatusConcurso;
  dataInclusao: string;
  dataAtualizacao: string | null;
  versao: number;
}

export interface ConcursoRequest {
  referencia: string | null;
  tipo: TipoAvaliacao;
  nome: string;
  sigla: string | null;
  orgao: string | null;
  banca: string | null;
  edital: string | null;
  anoExercicio: number | null;
  anoProva: number;
  dataProva: string | null;
  descricao: string | null;
  urlEdital: string | null;
}

export interface ConcursoFiltro {
  tipo?: TipoAvaliacao | '';
  banca?: string;
  orgao?: string;
  ano?: number | '';
  status?: StatusConcurso | '';
  texto?: string;
}
