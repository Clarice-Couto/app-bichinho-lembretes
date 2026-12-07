import { describe, expect, test } from '@jest/globals';
import { entender } from '../cerebro/entender';
import { AJUSTES_PADRAO, type Guardado } from '../modelo';
import { mensagemCobranca } from '../personalidade/falas';
import { avisosDeRotina, avisosDoItem } from './planejar';

const AGORA = new Date(2026, 11, 7, 10, 0); // segunda, 10h

function item(frase: string, extra: Partial<Guardado> = {}): Guardado {
  return { ...entender(frase, AGORA), id: frase, criadoEm: AGORA, notificacoes: [], ...extra };
}

describe('avisos de cada item', () => {
  test('tarefa com hora avisa na hora', () => {
    const a = avisosDoItem(item('ligar pro dentista amanhã às 15h'), { nome: 'Clarice' }, AGORA);
    expect(a).toHaveLength(1);
    expect(a[0].quando).toEqual(new Date(2026, 11, 8, 15));
    expect(a[0].corpo).toContain('Clarice');
  });

  test('cobrança que eu devo avisa na véspera e no dia', () => {
    const a = avisosDoItem(item('A Maria me pediu o relatório até sexta'), { nome: '' }, AGORA);
    expect(a.map((x) => x.quando)).toEqual([new Date(2026, 11, 11, 9), new Date(2026, 11, 10, 19)]);
    expect(a[1].titulo).toContain('Maria');
  });

  test('o que me devem não tem véspera', () => {
    const a = avisosDoItem(item('O Pedro ficou de me mandar as fotos sexta'), { nome: '' }, AGORA);
    expect(a).toHaveLength(1);
    expect(a[0].titulo).toContain('Pedro');
  });

  test('item resolvido, sem data ou ideia não avisa', () => {
    expect(avisosDoItem(item('ligar amanhã às 15h', { resolvidoEm: AGORA }), { nome: '' }, AGORA)).toEqual([]);
    expect(avisosDoItem(item('pagar o boleto'), { nome: '' }, AGORA)).toEqual([]);
    expect(avisosDoItem(item('tive uma ideia amanhã'), { nome: '' }, AGORA)).toEqual([]);
  });

  test('horário que já passou não avisa', () => {
    const passado = item('reunião', { quando: new Date(2026, 11, 7, 8), temHora: true });
    expect(avisosDoItem(passado, { nome: '' }, AGORA)).toEqual([]);
  });
});

describe('avisos de rotina', () => {
  test('resumo do dia e ideias no domingo', () => {
    const itens = [item('pagar o boleto'), item('tive uma ideia: podcast')];
    const a = avisosDeRotina(itens, AJUSTES_PADRAO, AGORA);
    expect(a[0].quando).toEqual(new Date(2026, 11, 7, 20));
    expect(a[0].corpo).toContain('1 coisa');
    expect(a[1].quando).toEqual(new Date(2026, 11, 13, 10));
  });

  test('sem pendências, sem resumo', () => {
    expect(avisosDeRotina([], AJUSTES_PADRAO, AGORA)).toEqual([]);
  });

  test('depois da hora do resumo, vai para amanhã', () => {
    const tarde = new Date(2026, 11, 7, 21);
    const a = avisosDeRotina([item('pagar o boleto')], AJUSTES_PADRAO, tarde);
    expect(a[0].quando).toEqual(new Date(2026, 11, 8, 20));
  });
});

describe('mensagem de cobrança no WhatsApp', () => {
  test('tira o nome e o "ficou de"', () => {
    expect(mensagemCobranca('Pedro', 'O Pedro ficou de me mandar as fotos')).toBe(
      'Oi, Pedro! Tudo bem? Passando só pra lembrar: mandar as fotos 🙏',
    );
  });
});
