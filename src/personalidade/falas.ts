import { descreverQuando, type Entendimento } from '../cerebro/entender';

/**
 * A personalidade do Mandacaru: a amiga sincera nordestina.
 * Carinhosa, um pouco dramática, não passa pano e nunca humilha.
 */

export type Humor = 'feliz' | 'neutro' | 'emburrado' | 'dramatico';

function sortear<T>(lista: T[]): T {
  return lista[Math.floor(Math.random() * lista.length)];
}

export const SAUDACOES: Record<Humor, string[]> = {
  feliz: ['Oxe, que orgulho! Olha eu florindo 🌸', 'Tu tá voando hoje, visse?'],
  neutro: ['Me conta o que tu não quer esquecer.', 'Fala comigo, que eu guardo.'],
  emburrado: ['Tá acumulando coisa aqui, hein 😒', 'Eu guardo, mas tu tem que resolver, né?'],
  dramatico: ['Venceu prazo... tô aqui murchinho 🥀', 'Ai, meus espinhos. Ainda dá tempo, bora?'],
};

/** semente: número entre 0 e 1, para a fala não mudar a cada redesenho da tela */
export function saudacao(humor: Humor, semente: number): string {
  const lista = SAUDACOES[humor];
  return lista[Math.floor(semente * lista.length)];
}

const ROTULO_TIPO = {
  tarefa: 'Tarefa',
  cobranca: 'Cobrança',
  ideia: 'Ideia',
  compra: 'Compra',
} as const;

export function rotuloTipo(tipo: Entendimento['tipo']): string {
  return ROTULO_TIPO[tipo];
}

/** O que o Mandacaru responde logo depois de anotar */
export function confirmacao(e: Entendimento, agora: Date = new Date()): string {
  const quando = e.quando ? `, ${descreverQuando(e.quando, e.temHora, agora)}` : '';
  switch (e.tipo) {
    case 'ideia':
      return `Que ideia boa! Guardei, visse? Te devolvo no domingo.`;
    case 'compra':
      return `Anotei na lista de compras${quando}.`;
    case 'cobranca':
      return e.pessoa
        ? `Anotei, visse? Coisa pra ${e.pessoa}${quando}. Não vou deixar tu esquecer.`
        : `Anotei a cobrança${quando}.`;
    default:
      return e.quando ? `Anotei! Te lembro ${descreverQuando(e.quando, e.temHora, agora)}.` : 'Anotei! Fica comigo.';
  }
}

export function comemoracao(): string {
  return sortear(['Oxe, resolveu! Que orgulho 🌸', 'Uma a menos! Tô florindo aqui.', 'Isso, criatura! 💚']);
}

export function contador(pendentes: number): string {
  if (pendentes === 0) return 'Nada pendente. Que paz!';
  if (pendentes === 1) return '1 coisa guardada';
  return `${pendentes} coisas guardadas`;
}
