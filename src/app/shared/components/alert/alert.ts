import { Component, input } from '@angular/core';

@Component({
  selector: 'app-alert',
  templateUrl: './alert.html',
  styleUrl: './alert.scss',
  host: { '[class]': 'type()', '[attr.role]': "type() === 'error' ? 'alert' : 'status'" },
})
export class Alert {
  readonly type = input<'error' | 'success' | 'info'>('info');
}
