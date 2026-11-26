export interface ExchangeRequest {
  daysSincePurchase: number;
  hasReceipt: boolean;
  defective: boolean;
  opened: boolean;
}

export interface ExchangeDecision {
  approved: boolean;
  message: string;
}

export function evaluateExchange(request: ExchangeRequest): ExchangeDecision {
  if (!Number.isInteger(request.daysSincePurchase) || request.daysSincePurchase < 0) {
    throw new Error('Informe um número inteiro de dias igual ou maior que zero.');
  }
  if (
    typeof request.hasReceipt !== 'boolean' ||
    typeof request.defective !== 'boolean' ||
    typeof request.opened !== 'boolean'
  ) {
    throw new Error('Informe as condições da solicitação.');
  }
  if (!request.hasReceipt) {
    return { approved: false, message: 'Troca recusada: comprovante de compra necessário.' };
  }
  if (request.defective) {
    return request.daysSincePurchase <= 90
      ? { approved: true, message: 'Troca aprovada: produto com defeito dentro do prazo.' }
      : { approved: false, message: 'Troca recusada: prazo para produto com defeito encerrado.' };
  }
  if (request.daysSincePurchase > 30) {
    return { approved: false, message: 'Troca recusada: prazo para troca sem defeito encerrado.' };
  }
  if (request.opened) {
    return { approved: false, message: 'Troca recusada: produto sem defeito foi aberto.' };
  }
  return { approved: true, message: 'Troca aprovada: produto sem defeito dentro do prazo e fechado.' };
}
