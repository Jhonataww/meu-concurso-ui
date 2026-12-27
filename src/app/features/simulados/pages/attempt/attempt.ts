import { Component, inject, input } from '@angular/core';
import { AttemptApi } from '../../../../core/api/attempt.api';
import { remote } from '../../../../core/http/remote';
import { Tentativa } from '../../../../core/models/simulado.model';
import { Alert } from '../../../../shared/components/alert/alert';
import { Header } from '../../../../shared/components/header/header';
import { Page } from '../../../../shared/components/page/page';
import { AttemptResult } from '../../components/attempt-result/attempt-result';
import { AttemptRun } from '../../components/attempt-run/attempt-run';

@Component({
  selector: 'app-attempt',
  imports: [Alert, AttemptResult, AttemptRun, Header, Page],
  templateUrl: './attempt.html',
  styleUrl: './attempt.scss',
})
export class Attempt {
  readonly id = input.required<string>();

  private readonly api = inject(AttemptApi);

  protected readonly attempt = remote(
    () => this.id(),
    (id) => this.api.get(id),
    null as Tentativa | null,
  );
}
