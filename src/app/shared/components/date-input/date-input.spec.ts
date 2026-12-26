import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { DateInput } from './date-input';

@Component({
  imports: [DateInput, FormsModule],
  template: `<app-date-input label="De" max="2026-12-31" [(ngModel)]="date" />`,
})
class Host {
  date = signal('2026-12-01');
}

describe('DateInput', () => {
  it('sincroniza o valor nos dois sentidos e sinaliza data fora do período', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector('input')!;

    expect(input.value).toBe('2026-12-01');

    input.value = '2027-01-05';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(fixture.componentInstance.date()).toBe('2027-01-05');
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });
});
