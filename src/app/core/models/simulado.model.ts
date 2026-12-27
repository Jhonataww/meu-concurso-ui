import { TipoCorrecao, TipoQuestao } from './question.model';

export type TipoSimulado = 'TREINO' | 'AVALIACAO' | 'REVISAO' | 'PERSONALIZADO';
export type TipoSelecao = 'MANUAL' | 'ALEATORIA';
export type StatusSimulado = 'RASCUNHO' | 'PUBLICADO' | 'ENCERRADO' | 'INATIVO';
export type StatusTentativa =
  'EM_ANDAMENTO' | 'AGUARDANDO_CORRECAO' | 'CONCLUIDA' | 'CANCELADA' | 'EXPIRADA';

export const TIPO_SIMULADO_LABEL: Record<TipoSimulado, string> = {
  TREINO: 'Treino',
  AVALIACAO: 'Avaliação',
  REVISAO: 'Revisão',
  PERSONALIZADO: 'Personalizado',
};

export const TIPO_SELECAO_LABEL: Record<TipoSelecao, string> = {
  MANUAL: 'Questões escolhidas',
  ALEATORIA: 'Sorteio aleatório',
};

export interface Simulado {
  id: number;
  nome: string;
  descricao: string | null;
  tipo: TipoSimulado;
  selecao: TipoSelecao;
  status: StatusSimulado;
  tempoLimiteMinutos: number | null;
  tentativasPermitidas: number | null;
  questoesSortear: number | null;
  exibirGabarito: boolean;
  idUsuarioCriacao: number;
  disponivelInicio: string | null;
  disponivelFim: string | null;
  dataInclusao: string;
  dataAtualizacao: string | null;
  versao: number;
}

export interface SimuladoRequest {
  nome: string;
  descricao: string | null;
  tipo: TipoSimulado;
  selecao: TipoSelecao;
  tempoLimiteMinutos: number | null;
  tentativasPermitidas: number | null;
  questoesSortear: number | null;
  exibirGabarito: boolean;
  disponivelInicio: string | null;
  disponivelFim: string | null;
}

export interface SimuladoQuestao {
  id: number;
  idQuestao: number;
  ordem: number;
  pontos: number;
  enunciado: string;
  disciplina: string | null;
  assunto: string | null;
  statusQuestao: string;
}

export interface SimuladoQuestaoRequest {
  idQuestao: number;
  ordem: number | null;
  pontos: number | null;
}

export interface AlternativaTentativa {
  id: number;
  codigo: string;
  ordem: number;
  texto: string;
  correta?: boolean;
  justificativa?: string;
}

export interface QuestaoTentativa {
  idResposta: number;
  ordem: number;
  pontos: number;
  idQuestao: number;
  tipo: TipoQuestao;
  tipoCorrecao: TipoCorrecao;
  enunciado: string;
  textoBase?: string;
  disciplina?: string;
  assunto?: string;
  alternativas?: AlternativaTentativa[];
  respondida: boolean;
  alternativasSelecionadas?: number[];
  respostaTexto?: string;
  dataResposta?: string;
  correta?: boolean;
  feedbackCorrecao?: string;
  resolucao?: string;
}

export interface Tentativa {
  id: number;
  idSimulado: number;
  nomeSimulado: string;
  status: StatusTentativa;
  inicio: string;
  limite?: string;
  finalizacao?: string;
  acertos: number;
  erros: number;
  naoRespondidas: number;
  pendentesCorrecao: number;
  pontuacao?: number;
  percentual?: number;
  tempoGastoSegundos?: number;
  gabaritoLiberado: boolean;
  questoes?: QuestaoTentativa[];
}

export interface TentativaResumo {
  id: number;
  idSimulado: number;
  nomeSimulado: string;
  idUsuario: number;
  status: StatusTentativa;
  inicio: string;
  finalizacao: string | null;
  acertos: number;
  erros: number;
  naoRespondidas: number;
  pendentesCorrecao: number;
  pontuacao: number | null;
  percentual: number | null;
}

export interface RespostaRequest {
  idQuestao: number;
  alternativas: number[];
  respostaTexto: string | null;
  tempoGastoSegundos: number | null;
}

export interface CorrecaoManualRequest {
  correta: boolean;
  feedback: string | null;
}
