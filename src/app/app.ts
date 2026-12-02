import { CurrencyPipe } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { calculateLegacyOrder } from './legacy-order';
import { ExchangePanel } from './exchange/exchange-panel';
import { LegacyAccountPanel } from './legacy-accounts/legacy-account-panel';

@Component({
  selector: 'app-root',
  imports: [CurrencyPipe, FormsModule, ExchangePanel, LegacyAccountPanel],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly unitPriceCents = 12_990;
  protected readonly quantity = signal<number | null>(1);
  protected readonly vip = signal(false);
  protected readonly quote = computed(() => {
    const quantity = this.quantity();
    if (quantity === null || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      return null;
    }
    return calculateLegacyOrder({
      unitPriceCents: this.unitPriceCents,
      quantity,
      vip: this.vip(),
    });
  });
}
