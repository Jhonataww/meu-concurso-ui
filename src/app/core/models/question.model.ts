export type OrigemQuestao = 'PROVA_OFICIAL' | 'CURSO' | 'AUTORAL' | 'OUTRO';
export type TipoQuestao = 'OBJETIVA' | 'CERTO_ERRADO' | 'DISCURSIVA';
export type TipoCorrecao = 'UNICA' | 'MULTIPLA' | 'MANUAL';
export type DificuldadeQuestao = 'FACIL' | 'MEDIA' | 'DIFICIL' | 'NAO_CLASSIFICADA';
export type StatusQuestao = 'RASCUNHO' | 'PUBLICADA' | 'INATIVA' | 'ANULADA';
export type StatusAnaliseIa = 'NAO_SOLICITADA' | 'PENDENTE' | 'CONCLUIDA' | 'ERRO';

export const ORIGEM_LABEL: Record<OrigemQuestao, string> = {
  PROVA_OFICIAL: 'Prova oficial',
  CURSO: 'Curso',
  AUTORAL: 'Autoral',
  OUTRO: 'Outro',
};

export const TIPO_QUESTAO_LABEL: Record<TipoQuestao, string> = {
  OBJETIVA: 'Objetiva',
  CERTO_ERRADO: 'Certo ou errado',
  DISCURSIVA: 'Discursiva',
};

export const TIPO_CORRECAO_LABEL: Record<TipoCorrecao, string> = {
  UNICA: 'Resposta única',
  MULTIPLA: 'Múltipla seleção',
  MANUAL: 'Correção manual',
};

export const DIFICULDADE_LABEL: Record<DificuldadeQuestao, string> = {
  FACIL: 'Fácil',
  MEDIA: 'Média',
  DIFICIL: 'Difícil',
  NAO_CLASSIFICADA: 'Não classificada',
};

export const STATUS_QUESTAO_LABEL: Record<StatusQuestao, string> = {
  RASCUNHO: 'Rascunho',
  PUBLICADA: 'Publicada',
  INATIVA: 'Inativa',
  ANULADA: 'Anulada',
};

export const CORRECAO_POR_TIPO: Record<TipoQuestao, TipoCorrecao[]> = {
  OBJETIVA: ['UNICA', 'MULTIPLA'],
  CERTO_ERRADO: ['UNICA'],
  DISCURSIVA: ['MANUAL'],
};

export interface QuestaoResumo {
  id: number;
  idConcurso: number | null;
  origem: OrigemQuestao;
  caderno: string;
  numero: number | null;
  tipo: TipoQuestao;
  tipoCorrecao: TipoCorrecao;
  enunciado: string;
  disciplina: string | null;
  assunto: string | null;
  dificuldade: DificuldadeQuestao;
  pontuacao: number;
  status: StatusQuestao;
}

export interface Alternativa {
  id: number;
  codigo: string;
  ordem: number;
  texto: string;
  correta?: boolean;
  justificativa?: string | null;
}

export interface QuestaoDetalhe extends QuestaoResumo {
  codigoOrigem?: string | null;
  textoBase: string | null;
  resolucao?: string | null;
  analiseProfessor?: string | null;
  analiseIa?: string | null;
  statusAnaliseIa?: StatusAnaliseIa;
  modeloIa?: string | null;
  dataAnaliseIa?: string | null;
  fonte: string | null;
  urlFonte?: string | null;
  versao?: number;
  alternativas: Alternativa[];
}

export interface QuestaoRequest {
  idConcurso: number | null;
  origem: OrigemQuestao;
  caderno: string | null;
  numero: number | null;
  codigoOrigem: string | null;
  tipo: TipoQuestao;
  tipoCorrecao: TipoCorrecao;
  enunciado: string;
  textoBase: string | null;
  disciplina: string | null;
  assunto: string | null;
  dificuldade: DificuldadeQuestao;
  pontuacao: number | null;
  resolucao: string | null;
  analiseProfessor: string | null;
  fonte: string | null;
  urlFonte: string | null;
}

export interface AlternativaRequest {
  codigo: string;
  ordem: number | null;
  texto: string;
  correta: boolean;
  justificativa: string | null;
}

export interface QuestaoFiltro {
  idConcurso?: number | '';
  disciplina?: string;
  assunto?: string;
  dificuldade?: DificuldadeQuestao | '';
  status?: StatusQuestao | '';
  tipo?: TipoQuestao | '';
  origem?: OrigemQuestao | '';
  texto?: string;
}

export interface QuestaoEstatistica {
  idQuestao: number;
  qtRespostas: number;
  qtAcertos: number;
  qtErros: number;
  qtNaoRespondidas: number;
  qtAlunosAcertaram: number;
  qtAlunosErraram: number;
  pcAcerto: number | null;
}
