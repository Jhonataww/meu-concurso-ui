import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { InteractionFeedback } from './core/services/interaction-feedback';
import { ConfirmDialog } from './shared/components/confirm-dialog/confirm-dialog';
import { ToastHost } from './shared/components/toast/toast';

@Component({
  imports: [RouterOutlet, ConfirmDialog, ToastHost],
  selector: 'app-root',
  styleUrl: './app.component.scss',
  templateUrl: './app.component.html',
})
export class AppComponent {
  constructor() {
    inject(InteractionFeedback).start();
  }
}
