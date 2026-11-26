import { evaluateExchange, type ExchangeRequest } from './exchange';

describe('Solicitação de troca', () => {
  const request: ExchangeRequest = {
    daysSincePurchase: 0,
    hasReceipt: true,
    defective: false,
    opened: false,
  };
  const evaluate = (changes: Partial<ExchangeRequest>) =>
    evaluateExchange({ ...request, ...changes });

  it('exige comprovante antes de verificar defeito, prazo ou embalagem', () => {
    expect(evaluate({ hasReceipt: false, defective: true, opened: true, daysSincePurchase: 91 }))
      .toEqual({ approved: false, message: 'Troca recusada: comprovante de compra necessário.' });
  });

  it('aceita produtos com defeito até 90 dias mesmo abertos', () => {
    expect(evaluate({ defective: true, opened: true, daysSincePurchase: 90 }).approved).toBeTrue();
    expect(evaluate({ defective: true, daysSincePurchase: 91 })).toEqual({
      approved: false,
      message: 'Troca recusada: prazo para produto com defeito encerrado.',
    });
  });

  it('aceita produtos sem defeito fechados até 30 dias', () => {
    expect(evaluate({ daysSincePurchase: 0 }).approved).toBeTrue();
    expect(evaluate({ daysSincePurchase: 30 }).approved).toBeTrue();
    expect(evaluate({ daysSincePurchase: 31 })).toEqual({
      approved: false,
      message: 'Troca recusada: prazo para troca sem defeito encerrado.',
    });
  });

  it('recusa produto aberto sem defeito e prioriza o prazo quando ambos são inválidos', () => {
    expect(evaluate({ opened: true }).message).toContain('foi aberto');
    expect(evaluate({ opened: true, daysSincePurchase: 31 }).message).toContain('prazo');
  });

  it('rejeita dias inválidos e condições que não sejam booleanas', () => {
    for (const daysSincePurchase of [-1, 1.5, NaN, Infinity]) {
      expect(() => evaluate({ daysSincePurchase })).toThrowError();
    }
    const invalidRequest = { ...request, hasReceipt: null };
    // @ts-expect-error Validate inputs received from untyped callers.
    expect(() => evaluateExchange(invalidRequest)).toThrowError();
  });
});
