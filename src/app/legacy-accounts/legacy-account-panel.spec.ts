import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { TestBed } from '@angular/core/testing';
import { LegacyAccountPanel } from './legacy-account-panel';
import { LegacyAccountService, type IssuedAccount } from './legacy-account.service';

describe('Painel de fechamento de contas', () => {
  let service: jasmine.SpyObj<LegacyAccountService>;
  const issued: IssuedAccount = {
    situacao: 'EMITIDO', bruto: 10000, desconto: 1200, multa: 0, juros: 0, tarifa: 0, total: 8800,
  };

  beforeAll(() => registerLocaleData(localePt));
  beforeEach(async () => {
    service = jasmine.createSpyObj<LegacyAccountService>('LegacyAccountService', ['closeAccount']);
    await TestBed.configureTestingModule({
      imports: [LegacyAccountPanel],
      providers: [{ provide: LegacyAccountService, useValue: service }],
    }).compileComponents();
  });

  it('envia o exemplo Premium ao serviço e mostra o cálculo retornado', async () => {
    service.closeAccount.and.resolveTo(issued);
    const fixture = TestBed.createComponent(LegacyAccountPanel);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    element.querySelector<HTMLButtonElement>('[data-example="premium"]')!.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(service.closeAccount).toHaveBeenCalledOnceWith({
      valor: 10000, meses: 8, atraso: 0, plano: 'PREMIUM', ativo: true, isento: false,
    });
    expect(element.querySelector('.result')?.textContent).toContain('Conta emitida');
    expect(element.querySelector('.account-total')?.textContent).toContain('88,00');
  });

  it('mostra o motivo retornado para uma conta inativa com atraso', async () => {
    service.closeAccount.and.resolveTo({ situacao: 'RECUSADO', motivo: 'INATIVO' });
    const fixture = TestBed.createComponent(LegacyAccountPanel);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    element.querySelector<HTMLButtonElement>('[data-example="inactive"]')!.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(service.closeAccount).toHaveBeenCalledOnceWith({
      valor: 10000, meses: 8, atraso: 61, plano: 'PREMIUM', ativo: false, isento: false,
    });
    expect(element.querySelector('.result')?.textContent).toContain('Motivo: conta inativa.');
  });

  it('valida o valor e não exibe um resultado anterior após editar', async () => {
    service.closeAccount.and.resolveTo(issued);
    const fixture = TestBed.createComponent(LegacyAccountPanel);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    element.querySelector<HTMLButtonElement>('[data-example="premium"]')!.click();
    await fixture.whenStable();
    fixture.detectChanges();

    const amount = element.querySelector<HTMLInputElement>('#account-amount')!;
    amount.value = '0,00';
    amount.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    element.querySelector<HTMLButtonElement>('.calculate')!.click();
    fixture.detectChanges();
    expect(service.closeAccount).toHaveBeenCalledTimes(1);
    expect(element.querySelector('[role="alert"]')?.textContent).toContain('valor positivo');
    expect(element.querySelector('.account-total')).toBeNull();
  });

  it('informa falha de conexão sem mostrar sucesso', async () => {
    service.closeAccount.and.rejectWith(new Error('Serviço de fechamento indisponível.'));
    const fixture = TestBed.createComponent(LegacyAccountPanel);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    element.querySelector<HTMLButtonElement>('[data-example="delay-60"]')!.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(element.querySelector('[role="alert"]')?.textContent).toContain('indisponível');
    expect(element.querySelector('.account-total')).toBeNull();
  });
});
