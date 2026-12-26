import { Injectable } from '@angular/core';
import { QUESTIONS } from './question.data';
import { QuestionFilters } from '../../../core/models/filter.model';
import { Question } from '../models/question.model';

const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const matches = (selected: string[], ...values: string[]) =>
  selected.length === 0 || values.some((value) => selected.includes(value));

@Injectable({ providedIn: 'root' })
export class QuestionService {
  search(filters: QuestionFilters): Question[] {
    const query = normalize(filters.query);

    return QUESTIONS.filter(
      (question) =>
        normalize(question.statement).includes(query) &&
        matches(filters.disciplines, question.disciplineId) &&
        matches(filters.contents, question.contentId) &&
        matches(filters.topics, question.topicId) &&
        matches(filters.tags, ...question.tags),
    );
  }

  findById(id: string): Question | undefined {
    return QUESTIONS.find((question) => question.id === id);
  }
}
