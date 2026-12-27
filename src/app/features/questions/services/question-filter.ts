import { QuestaoResumo } from '../../../core/models/question.model';
import { QuestionFilters } from '../models/question-filters.model';

export const normalize = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const matches = (selected: string[], value: string | null | undefined): boolean =>
  selected.length === 0 || (value != null && selected.includes(value));

export const filterQuestions = (
  questions: readonly QuestaoResumo[],
  filters: QuestionFilters,
): QuestaoResumo[] => {
  const query = normalize(filters.query);

  return questions.filter(
    (question) =>
      normalize(question.enunciado).includes(query) &&
      matches(filters.disciplines, question.disciplina) &&
      matches(filters.subjects, question.assunto) &&
      matches(filters.difficulties, question.dificuldade) &&
      matches(
        filters.contests,
        question.idConcurso === null ? null : String(question.idConcurso),
      ) &&
      matches(filters.statuses, question.status),
  );
};
