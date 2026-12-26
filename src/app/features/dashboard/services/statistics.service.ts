import { Injectable } from '@angular/core';
import { Statistic } from '../models/statistics.model';

@Injectable({ providedIn: 'root' })
export class StatisticsService {
  readonly lastSevenDays: Statistic[] = [
    { id: 'correct', label: 'Certas', value: '1', icon: 'check', tone: 'success' },
    { id: 'wrong', label: 'Erradas', value: '0', icon: 'close', tone: 'error' },
    { id: 'strengths', label: 'Pontos Fortes', value: '0' },
    { id: 'weaknesses', label: 'Pontos Melhorar', value: '0' },
    { id: 'time', label: 'Tempo Médio', value: '3 seg', fullWidth: true },
  ];
}
