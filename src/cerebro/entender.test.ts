import { describe, expect, test } from '@jest/globals';
import { descreverQuando, entender } from './entender';

// Segunda-feira, 7 de dezembro de 2026, 10h
const AGORA = new Date(2026, 11, 7, 10, 0);

function dataLocal(y: number, m: number, d: number, h = 9, min = 0) {
  return new Date(y, m - 1, d, h, min);
}

describe('entender: quem e tipo', () => {
  test('cobrança com pessoa e prazo', () => {
    const r = entender('A Maria me pediu o relatório até sexta', AGORA);
    expect(r.tipo).toBe('cobranca');
    expect(r.pessoa).toBe('Maria');
    expect(r.quando).toEqual(dataLocal(2026, 12, 11));
    expect(r.temHora).toBe(false);
    expect(r.titulo).toBe('A Maria me pediu o relatório');
  });

  test('promessa para alguém', () => {
    const r = entender('prometi pro João mandar o orçamento amanhã', AGORA);
    expect(r.tipo).toBe('cobranca');
    expect(r.pessoa).toBe('João');
  });

  test('alguém me deve', () => {
    const r = entender('O Pedro ficou de me mandar as fotos amanhã', AGORA);
    expect(r.tipo).toBe('cobranca');
    expect(r.pessoa).toBe('Pedro');
    expect(r.direcao).toBe('me_devem');
  });

  test('eu devo para alguém', () => {
    const r = entender('A Maria me pediu o relatório até sexta', AGORA);
    expect(r.direcao).toBe('eu_devo');
  });

  test('chefe vira pessoa', () => {
    const r = entender('minha chefe pediu os números de vendas', AGORA);
    expect(r.tipo).toBe('cobranca');
    expect(r.pessoa).toBe('Chefe');
  });

  test('ideia', () => {
    const r = entender('Tive uma ideia: fazer um vídeo sobre o app', AGORA);
    expect(r.tipo).toBe('ideia');
    expect(r.pessoa).toBeUndefined();
    expect(r.titulo).toBe('Fazer um vídeo sobre o app');
  });

  test('compra', () => {
    const r = entender('comprar leite e café', AGORA);
    expect(r.tipo).toBe('compra');
  });

  test('tarefa simples sem data', () => {
    const r = entender('Lembrar de pagar o boleto da internet', AGORA);
    expect(r.tipo).toBe('tarefa');
    expect(r.quando).toBeUndefined();
    expect(r.titulo).toBe('Pagar o boleto da internet');
  });
});

describe('entender: quando', () => {
  test('amanhã às 15h', () => {
    const r = entender('ligar pro dentista amanhã às 15h', AGORA);
    expect(r.quando).toEqual(dataLocal(2026, 12, 8, 15));
    expect(r.temHora).toBe(true);
    expect(r.titulo).toBe('Ligar pro dentista');
  });

  test('hora com minutos', () => {
    const r = entender('reunião hoje 16:30', AGORA);
    expect(r.quando).toEqual(dataLocal(2026, 12, 7, 16, 30));
  });

  test('só a hora, que já passou, vai para amanhã', () => {
    const r = entender('tomar remédio às 8h', AGORA);
    expect(r.quando).toEqual(dataLocal(2026, 12, 8, 8));
  });

  test('daqui a 2 horas', () => {
    const r = entender('tirar a roupa do varal daqui a 2 horas', AGORA);
    expect(r.quando).toEqual(dataLocal(2026, 12, 7, 12));
    expect(r.titulo).toBe('Tirar a roupa do varal');
  });

  test('daqui a meia hora', () => {
    const r = entender('beber água daqui a meia hora', AGORA);
    expect(r.quando).toEqual(dataLocal(2026, 12, 7, 10, 30));
  });

  test('em dez minutos (número por extenso)', () => {
    const r = entender('desligar o forno em dez minutos', AGORA);
    expect(r.quando).toEqual(dataLocal(2026, 12, 7, 10, 10));
  });

  test('segunda que vem, sendo hoje segunda', () => {
    const r = entender('mandar o relatório segunda que vem', AGORA);
    expect(r.quando).toEqual(dataLocal(2026, 12, 14));
  });

  test('quarta-feira à tarde', () => {
    const r = entender('dentista quarta-feira à tarde', AGORA);
    expect(r.quando).toEqual(dataLocal(2026, 12, 9, 15));
  });

  test('fim do mês', () => {
    const r = entender('pagar o aluguel até o fim do mês', AGORA);
    expect(r.quando).toEqual(dataLocal(2026, 12, 31));
  });

  test('dia 20', () => {
    const r = entender('aniversário da Ana dia 20', AGORA);
    expect(r.quando).toEqual(dataLocal(2026, 12, 20));
  });

  test('dia que já passou vai para o mês seguinte', () => {
    const r = entender('pagar a fatura dia 5', AGORA);
    expect(r.quando).toEqual(dataLocal(2027, 1, 5));
  });

  test('meio-dia', () => {
    const r = entender('almoço com a Bia amanhã ao meio-dia', AGORA);
    expect(r.quando).toEqual(dataLocal(2026, 12, 8, 12));
  });
});

describe('descreverQuando', () => {
  test('hoje com hora', () => {
    expect(descreverQuando(dataLocal(2026, 12, 7, 15), true, AGORA)).toBe('hoje às 15h');
  });
  test('amanhã sem hora', () => {
    expect(descreverQuando(dataLocal(2026, 12, 8), false, AGORA)).toBe('amanhã');
  });
  test('dia da semana com minutos', () => {
    expect(descreverQuando(dataLocal(2026, 12, 11, 9, 30), true, AGORA)).toBe('sexta às 9h30');
  });
  test('data distante', () => {
    expect(descreverQuando(dataLocal(2026, 12, 31), false, AGORA)).toBe('dia 31/12');
  });
});
