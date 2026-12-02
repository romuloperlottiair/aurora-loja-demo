import { Injectable } from '@angular/core';

export interface LegacyAccountInput {
  valor: number;
  meses: number;
  atraso: number;
  plano: 'PADRAO' | 'PREMIUM';
  ativo: boolean;
  isento: boolean;
}

export interface IssuedAccount {
  situacao: 'EMITIDO';
  bruto: number;
  desconto: number;
  multa: number;
  juros: number;
  tarifa: number;
  total: number;
}

export interface RejectedAccount {
  situacao: 'RECUSADO';
  motivo: 'INATIVO' | 'ATRASO';
}

export type LegacyAccountResult = IssuedAccount | RejectedAccount;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isResult(value: unknown): value is LegacyAccountResult {
  if (!isRecord(value)) return false;
  if (value['situacao'] === 'RECUSADO') {
    return value['motivo'] === 'INATIVO' || value['motivo'] === 'ATRASO';
  }
  if (value['situacao'] !== 'EMITIDO') return false;
  return ['bruto', 'desconto', 'multa', 'juros', 'tarifa', 'total'].every(
    (key) => typeof value[key] === 'number' && Number.isSafeInteger(value[key]) && value[key] >= 0,
  );
}

@Injectable({ providedIn: 'root' })
export class LegacyAccountService {
  async closeAccount(input: LegacyAccountInput): Promise<LegacyAccountResult> {
    let response: Response;
    try {
      response = await fetch('http://127.0.0.1:8765/api/fechamento', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
    } catch {
      throw new Error(
        'Serviço de fechamento indisponível. Inicie o serviço Python no laboratório e tente novamente.',
      );
    }

    let body: unknown;
    try {
      body = await response.json();
    } catch {
      throw new Error('O serviço de fechamento retornou uma resposta inválida.');
    }
    if (!response.ok) {
      const detail = isRecord(body) && typeof body['error'] === 'string'
        ? body['error']
        : `Erro HTTP ${response.status}.`;
      throw new Error(`Não foi possível calcular: ${detail}`);
    }
    if (!isResult(body)) {
      throw new Error('O serviço de fechamento retornou uma resposta inválida.');
    }
    return body;
  }
}
