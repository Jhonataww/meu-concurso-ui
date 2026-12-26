import { Injectable } from '@angular/core';
import { AnswerRecord } from '../models/answer-record.model';
import { ANSWER_HISTORY } from './history.data';

@Injectable({ providedIn: 'root' })
export class HistoryService {
  findByPeriod(from: string, to: string): AnswerRecord[] {
    return ANSWER_HISTORY.filter(
      (record) => (!from || record.date >= from) && (!to || record.date <= to),
    );
  }
}
