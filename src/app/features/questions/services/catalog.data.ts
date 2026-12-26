import { Content, Discipline, FilterOption } from '../../../core/models/filter.model';

const slug = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');

const option = (label: string): FilterOption => ({ id: slug(label), label });

const discipline = (label: string, contents: Record<string, string[]>): Discipline => {
  const id = slug(label);

  return {
    id,
    label,
    contents: Object.entries(contents).map(([content, topics]): Content => ({
      id: `${id}.${slug(content)}`,
      label: content,
      topics: topics.map((topic) => ({
        id: `${id}.${slug(content)}.${slug(topic)}`,
        label: topic,
      })),
    })),
  };
};

export const DISCIPLINES: Discipline[] = [
  discipline('Arte', { 'História da Arte': ['Modernismo', 'Barroco'] }),
  discipline('Biologia', { Citologia: ['Organelas'], Ecologia: ['Cadeias alimentares'] }),
  discipline('Ensino Religioso', { 'Tradições religiosas': ['Diversidade cultural'] }),
  discipline('Espanhol', { 'Interpretação de texto': ['Falsos cognatos'] }),
  discipline('Filosofia', { 'Filosofia Antiga': ['Sócrates e Platão'] }),
  discipline('Física', { Mecânica: ['Leis de Newton', 'Cinemática'] }),
  discipline('Geografia', { 'Geografia do Brasil': ['Biomas', 'Relevo'] }),
  discipline('História', { 'Brasil República': ['Era Vargas'] }),
  discipline('Inglês', { Reading: ['Verb tenses'] }),
  discipline('Literatura', { 'Escolas literárias': ['Romantismo', 'Realismo'] }),
  discipline('Matemática', {
    Geometria: ['Áreas', 'Triângulos'],
    'Matemática Financeira': ['Porcentagem', 'Juros'],
    Estatística: ['Média e mediana'],
    'Noções de lógica': ['Proposições'],
  }),
  discipline('Português', { Gramática: ['Crase', 'Concordância'] }),
  discipline('Química', { 'Química Geral': ['Tabela periódica'] }),
  discipline('Sociologia', { 'Teoria sociológica': ['Durkheim'] }),
];

export const TAGS: FilterOption[] = ['Concurso', 'ENEM', 'Vestibular'].map(option);
