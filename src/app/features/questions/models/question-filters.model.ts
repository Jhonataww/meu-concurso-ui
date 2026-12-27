import { Params } from '@angular/router';

export interface FilterOption {
  id: string;
  label: string;
}

export interface QuestionFilters {
  query: string;
  disciplines: string[];
  subjects: string[];
  difficulties: string[];
  contests: string[];
  statuses: string[];
}

export const emptyFilters = (): QuestionFilters => ({
  query: '',
  disciplines: [],
  subjects: [],
  difficulties: [],
  contests: [],
  statuses: [],
});

const toList = (value: string | string[] | undefined): string[] =>
  value === undefined ? [] : Array.isArray(value) ? value : [value];

export const filtersToQuery = (filters: QuestionFilters): Params => {
  const query: Params = {};

  if (filters.query.trim()) {
    query['q'] = filters.query.trim();
  }

  const lists: [string, string[]][] = [
    ['disciplinas', filters.disciplines],
    ['assuntos', filters.subjects],
    ['dificuldades', filters.difficulties],
    ['concursos', filters.contests],
    ['situacoes', filters.statuses],
  ];

  for (const [key, values] of lists) {
    if (values.length) {
      query[key] = values;
    }
  }

  return query;
};

export const filtersFromQuery = (params: {
  q?: string;
  disciplinas?: string | string[];
  assuntos?: string | string[];
  dificuldades?: string | string[];
  concursos?: string | string[];
  situacoes?: string | string[];
}): QuestionFilters => ({
  query: params.q ?? '',
  disciplines: toList(params.disciplinas),
  subjects: toList(params.assuntos),
  difficulties: toList(params.dificuldades),
  contests: toList(params.concursos),
  statuses: toList(params.situacoes),
});
