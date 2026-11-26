import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('Simulador de pedido', () => {
  beforeAll(() => registerLocaleData(localePt));
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
  });

  it('atualiza o total quando o cliente altera quantidade e categoria', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.total-row')?.textContent).toContain('144,90');

    const quantity = element.querySelector<HTMLInputElement>('#quantity')!;
    quantity.value = '2';
    quantity.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(element.querySelector('.total-row')?.textContent).toContain('259,80');

    const vip = element.querySelector<HTMLInputElement>('#vip')!;
    vip.click();
    fixture.detectChanges();
    expect(element.querySelector('.total-row')?.textContent).toContain('233,82');
  });

  it('não mostra um total quando a quantidade é inválida e deixa o cupom desativado', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const quantity = element.querySelector<HTMLInputElement>('#quantity')!;
    quantity.value = '0';
    quantity.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(element.querySelector('.total-row')).toBeNull();
    expect(element.querySelector('.input-error')?.textContent).toContain('entre 1 e 10');
    expect(element.querySelector<HTMLInputElement>('#coupon')?.disabled).toBeTrue();
    expect(element.querySelector<HTMLButtonElement>('.coupon-action button')?.disabled).toBeTrue();
  });
});
