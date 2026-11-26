import { calculateLegacyOrder } from './legacy-order';

describe('Cálculo legado do pedido', () => {
  const quote = (unitPriceCents: number, quantity: number, vip: boolean) =>
    calculateLegacyOrder({ unitPriceCents, quantity, vip });

  it('cobra entrega abaixo do limite para cliente comum', () => {
    expect(quote(12_990, 1, false)).toEqual({
      subtotalCents: 12_990, discountCents: 0, baseCents: 12_990,
      shippingCents: 1_500, totalCents: 14_490,
    });
  });

  it('aplica desconto VIP a partir de 200 reais e calcula entrega após desconto', () => {
    expect(quote(19_999, 1, true).discountCents).toBe(0);
    expect(quote(20_000, 1, true)).toEqual({
      subtotalCents: 20_000, discountCents: 2_000, baseCents: 18_000,
      shippingCents: 1_500, totalCents: 19_500,
    });
    expect(quote(12_990, 2, true)).toEqual({
      subtotalCents: 25_980, discountCents: 2_598, baseCents: 23_382,
      shippingCents: 0, totalCents: 23_382,
    });
  });

  it('usa a base após desconto para a fronteira do frete', () => {
    expect(quote(19_999, 1, false).shippingCents).toBe(1_500);
    expect(quote(20_000, 1, false).shippingCents).toBe(0);
    expect(quote(20_001, 1, false).shippingCents).toBe(0);
  });

  it('arredonda meio centavo de desconto para cima', () => {
    expect(quote(20_004, 1, true).discountCents).toBe(2_000);
    expect(quote(20_005, 1, true).discountCents).toBe(2_001);
  });

  it('rejeita preço e quantidade inválidos', () => {
    for (const quantity of [0, 11, 1.5, NaN]) {
      expect(() => quote(12_990, quantity, false)).toThrowError();
    }
    for (const price of [0, -1, 1.5, Number.MAX_SAFE_INTEGER]) {
      expect(() => quote(price, 2, false)).toThrowError();
    }
  });
});
