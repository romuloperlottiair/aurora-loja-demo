import { TestBed } from '@angular/core/testing';
import { LegacyAccountService, type IssuedAccount, type LegacyAccountInput } from './legacy-account.service';

describe('Serviço de fechamento de contas', () => {
  const input: LegacyAccountInput = {
    valor: 10000, meses: 8, atraso: 0, plano: 'PREMIUM', ativo: true, isento: false,
  };

  it('envia os dados em centavos para o serviço Python', async () => {
    const result: IssuedAccount = {
      situacao: 'EMITIDO', bruto: 10000, desconto: 1200, multa: 0, juros: 0, tarifa: 0, total: 8800,
    };
    const fetchSpy = spyOn(window, 'fetch').and.resolveTo(new Response(JSON.stringify(result)));
    const service = TestBed.inject(LegacyAccountService);

    expect(await service.closeAccount(input)).toEqual(result);
    expect(fetchSpy).toHaveBeenCalledOnceWith(
      'http://127.0.0.1:8765/api/fechamento',
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) },
    );
  });

  it('apresenta erro para serviço indisponível ou resposta inválida', async () => {
    const fetchSpy = spyOn(window, 'fetch').and.rejectWith(new TypeError('connection failed'));
    const service = TestBed.inject(LegacyAccountService);
    await expectAsync(service.closeAccount(input)).toBeRejectedWithError(/indisponível/);

    fetchSpy.and.resolveTo(new Response('{"situacao":"EMITIDO"}'));
    await expectAsync(service.closeAccount(input)).toBeRejectedWithError(/resposta inválida/);

    fetchSpy.and.resolveTo(new Response('{"error":"dados inválidos"}', { status: 400 }));
    await expectAsync(service.closeAccount(input)).toBeRejectedWithError(/dados inválidos/);
  });
});
