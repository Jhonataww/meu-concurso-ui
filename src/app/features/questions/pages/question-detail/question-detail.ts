import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { Header } from '../../../../shared/components/header/header';
import { QuestionService } from '../../services/question.service';
import { Page } from '../../../../shared/components/page/page';

@Component({
  selector: 'app-question-detail',
  imports: [Page, Header],
  templateUrl: './question-detail.html',
  styleUrl: './question-detail.scss',
})
export class QuestionDetail {
  readonly id = input.required<string>();

  private readonly questionService = inject(QuestionService);

  protected readonly question = computed(() => this.questionService.findById(this.id()));
  protected readonly selected = linkedSignal<string, number | null>({
    source: this.id,
    computation: () => null,
  });
  protected readonly answered = linkedSignal({ source: this.id, computation: () => false });
}
