import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  LegacyAccountService,
  type LegacyAccountInput,
  type LegacyAccountResult,
} from './legacy-account.service';

interface AccountExample {
  id: string;
  label: string;
  description: string;
  amount: string;
  input: Omit<LegacyAccountInput, 'valor'>;
}

function toCents(value: string): number | null {
  const match = /^(\d+)(?:[,.](\d{1,2}))?$/.exec(value.trim());
  if (!match) return null;
  const cents = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
  return Number.isSafeInteger(cents) && cents > 0 ? cents : null;
}

@Component({
  selector: 'app-legacy-account-panel',
  imports: [CurrencyPipe, FormsModule],
  templateUrl: './legacy-account-panel.html',
  styleUrls: ['../exchange/exchange-panel.css', './legacy-account-panel.css'],
})
export class LegacyAccountPanel {
  private readonly service = inject(LegacyAccountService);

  protected readonly amount = signal('100,00');
  protected readonly months = signal<number | null>(8);
  protected readonly delay = signal<number | null>(0);
  protected readonly plan = signal<LegacyAccountInput['plano']>('PREMIUM');
  protected readonly active = signal(true);
  protected readonly exempt = signal(false);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly serviceError = signal(false);
  protected readonly result = signal<LegacyAccountResult | null>(null);
  protected readonly selectedExample = signal<AccountExample | null>(null);

  protected readonly examples: AccountExample[] = [
    {
      id: 'premium', label: 'Desconto Premium', description: 'Conta Premium, sem atraso.',
      amount: '100,00', input: { meses: 8, atraso: 0, plano: 'PREMIUM', ativo: true, isento: false },
    },
    {
      id: 'fee', label: 'Tarifa após desconto', description: 'A tarifa é avaliada após o desconto.',
      amount: '50,00', input: { meses: 8, atraso: 0, plano: 'PREMIUM', ativo: true, isento: false },
    },
    {
      id: 'exempt', label: 'Conta isenta', description: 'O mesmo valor, com isenção de tarifa.',
      amount: '50,00', input: { meses: 8, atraso: 0, plano: 'PREMIUM', ativo: true, isento: true },
    },
    {
      id: 'delay-60', label: 'Atraso · 60 dias', description: 'Fronteira de emissão com atraso.',
      amount: '100,00', input: { meses: 8, atraso: 60, plano: 'PREMIUM', ativo: true, isento: false },
    },
    {
      id: 'delay-61', label: 'Atraso · 61 dias', description: 'Conta ativa com 61 dias de atraso.',
      amount: '100,00', input: { meses: 8, atraso: 61, plano: 'PREMIUM', ativo: true, isento: false },
    },
    {
      id: 'inactive', label: 'Inativa + 61 dias', description: 'Duas condições de recusa ao mesmo tempo.',
      amount: '100,00', input: { meses: 8, atraso: 61, plano: 'PREMIUM', ativo: false, isento: false },
    },
  ];

  protected invalidate(): void {
    this.result.set(null);
    this.error.set(null);
    this.serviceError.set(false);
    this.selectedExample.set(null);
  }

  protected selectExample(example: AccountExample): void {
    this.amount.set(example.amount);
    this.months.set(example.input.meses);
    this.delay.set(example.input.atraso);
    this.plan.set(example.input.plano);
    this.active.set(example.input.ativo);
    this.exempt.set(example.input.isento);
    this.selectedExample.set(example);
    void this.calculate();
  }

  protected async calculate(): Promise<void> {
    if (this.loading()) return;
    this.result.set(null);
    this.error.set(null);
    this.serviceError.set(false);

    const valor = toCents(this.amount());
    const meses = this.months();
    const atraso = this.delay();
    if (valor === null) {
      this.error.set('Informe um valor positivo com até duas casas decimais, como 100,00.');
      return;
    }
    if (meses === null || !Number.isSafeInteger(meses) || meses < 0 ||
        atraso === null || !Number.isSafeInteger(atraso) || atraso < 0) {
      this.error.set('Informe meses e dias de atraso como números inteiros iguais ou maiores que zero.');
      return;
    }

    this.loading.set(true);
    try {
      this.result.set(await this.service.closeAccount({
        valor, meses, atraso, plano: this.plan(), ativo: this.active(), isento: this.exempt(),
      }));
    } catch (error) {
      this.serviceError.set(true);
      this.error.set(error instanceof Error ? error.message : 'Erro inesperado ao calcular o fechamento.');
    } finally {
      this.loading.set(false);
    }
  }
}
