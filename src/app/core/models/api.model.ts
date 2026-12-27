export interface Pagina<T> {
  conteudo: T[];
  pagina: number;
  tamanho: number;
  totalElementos: number;
  totalPaginas: number;
}

export interface PageQuery {
  page?: number;
  size?: number;
  sort?: string;
}

export interface FieldError {
  campo: string;
  mensagem: string;
}

export interface ProblemDetail {
  title?: string;
  detail?: string;
  status?: number;
  erros?: FieldError[];
}

export const emptyPage = <T>(): Pagina<T> => ({
  conteudo: [],
  pagina: 0,
  tamanho: 0,
  totalElementos: 0,
  totalPaginas: 0,
});
