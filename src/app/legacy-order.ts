export interface LegacyOrder {
  unitPriceCents: number;
  quantity: number;
  vip: boolean;
}

export interface LegacyQuote {
  subtotalCents: number;
  discountCents: number;
  baseCents: number;
  shippingCents: number;
  totalCents: number;
}

export function calculateLegacyOrder(order: LegacyOrder): LegacyQuote {
  if (!Number.isSafeInteger(order.unitPriceCents) || order.unitPriceCents <= 0) {
    throw new Error('O preço deve ser um valor positivo em centavos.');
  }
  if (!Number.isInteger(order.quantity) || order.quantity < 1 || order.quantity > 10) {
    throw new Error('Escolha uma quantidade entre 1 e 10.');
  }
  if (typeof order.vip !== 'boolean') {
    throw new Error('A categoria do cliente é inválida.');
  }

  const subtotalCents = order.unitPriceCents * order.quantity;
  if (!Number.isSafeInteger(subtotalCents) || subtotalCents > Number.MAX_SAFE_INTEGER - 1500) {
    throw new Error('O valor do pedido excede o limite suportado.');
  }
  const discountCents = order.vip && subtotalCents >= 20_000
    ? Math.floor(subtotalCents / 10) + (subtotalCents % 10 >= 5 ? 1 : 0)
    : 0;
  const baseCents = subtotalCents - discountCents;
  const shippingCents = baseCents >= 20_000 ? 0 : 1_500;

  return {
    subtotalCents,
    discountCents,
    baseCents,
    shippingCents,
    totalCents: baseCents + shippingCents,
  };
}
