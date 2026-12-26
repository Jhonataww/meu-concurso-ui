export interface FilterOption {
  id: string;
  label: string;
}

export interface Discipline extends FilterOption {
  contents: Content[];
}

export interface Content extends FilterOption {
  topics: FilterOption[];
}

export interface QuestionFilters {
  query: string;
  disciplines: string[];
  contents: string[];
  topics: string[];
  tags: string[];
}
