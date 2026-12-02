import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { evaluateExchange } from '../domain/exchange';

@Component({
  selector: 'app-exchange-panel',
  imports: [FormsModule],
  templateUrl: './exchange-panel.html',
  styleUrl: './exchange-panel.css',
})
export class ExchangePanel {
  protected readonly days = signal<number | null>(10);
  protected readonly hasReceipt = signal(true);
  protected readonly defective = signal(false);
  protected readonly opened = signal(false);

  protected applyExample(days: number, defective: boolean): void {
    this.days.set(days);
    this.hasReceipt.set(true);
    this.defective.set(defective);
    this.opened.set(false);
  }

  protected readonly decision = computed(() => {
    const days = this.days();
    if (days === null || !Number.isInteger(days) || days < 0) return null;
    return evaluateExchange({
      daysSincePurchase: days,
      hasReceipt: this.hasReceipt(),
      defective: this.defective(),
      opened: this.opened(),
    });
  });
}
