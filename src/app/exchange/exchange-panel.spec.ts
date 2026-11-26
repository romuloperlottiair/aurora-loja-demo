import { TestBed } from '@angular/core/testing';
import { ExchangePanel } from './exchange-panel';

describe('Painel de solicitação de troca', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ExchangePanel] }).compileComponents();
  });

  it('atualiza o resultado conforme a solicitação e informa dias inválidos', async () => {
    const fixture = TestBed.createComponent(ExchangePanel);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.result')?.textContent).toContain('Troca aprovada');

    const receipt = element.querySelector<HTMLInputElement>('#exchange-receipt')!;
    receipt.click();
    fixture.detectChanges();
    expect(element.querySelector('.result')?.textContent).toContain('comprovante de compra necessário');

    const days = element.querySelector<HTMLInputElement>('#exchange-days')!;
    days.value = '-1';
    days.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(element.querySelector('.result')?.textContent).toContain('Dados inválidos');
  });
});
