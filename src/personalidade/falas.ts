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

// ---------- notificações ----------

type ItemAviso = Pick<Entendimento, 'titulo' | 'tipo' | 'pessoa' | 'direcao'>;

function semPontoFinal(t: string) {
  return t.replace(/[.!]+$/, '');
}

export function avisoNaHora(item: ItemAviso, nome = ''): { titulo: string; corpo: string } {
  const ei = nome ? `Ei, ${nome}! ` : 'Ei! ';
  const t = semPontoFinal(item.titulo);
  if (item.tipo === 'cobranca' && item.pessoa && item.direcao === 'me_devem') {
    return { titulo: `🌵 ${item.pessoa} ficou de te dar retorno`, corpo: `${t}. Quer que eu te ajude a cobrar?` };
  }
  if (item.tipo === 'cobranca' && item.pessoa) {
    return { titulo: `🌵 ${item.pessoa} tá esperando`, corpo: `${ei}${t}. Bora resolver, visse?` };
  }
  if (item.tipo === 'compra') {
    return { titulo: '🛒 Lista de compras', corpo: `${t}. Não volta pra casa sem, hein!` };
  }
  return { titulo: '🌵 Chegou a hora', corpo: `${ei}${t}. Tô de olho 👀` };
}

export function avisoVespera(item: ItemAviso): { titulo: string; corpo: string } {
  const t = semPontoFinal(item.titulo);
  return item.pessoa
    ? { titulo: `👀 Amanhã ${item.pessoa} vai te cobrar`, corpo: `${t}. Melhor adiantar hoje, né?` }
    : { titulo: '👀 É amanhã, visse?', corpo: `${t}. Só lembrando pra não pegar tu de surpresa.` };
}

export function avisoResumo(pendentes: number, nome = ''): { titulo: string; corpo: string } {
  const quem = nome ? `, ${nome}` : '';
  return {
    titulo: '🌵 Resumo do dia',
    corpo:
      pendentes === 1
        ? `Tem 1 coisa guardada comigo${quem}. Resolve e eu floresço 🌸`
        : `Tem ${pendentes} coisas guardadas comigo${quem}. Passa aqui antes de dormir?`,
  };
}

export function avisoIdeias(quantas: number): { titulo: string; corpo: string } {
  return {
    titulo: '💡 Domingo é dia de ideia',
    corpo: quantas === 1 ? 'Tu tem 1 ideia guardada comigo. Bora tirar do papel?' : `Tu tem ${quantas} ideias guardadas comigo. Bora tirar alguma do papel?`,
  };
}

export function mensagemCobranca(pessoa: string, titulo: string): string {
  const assunto = semPontoFinal(titulo)
    .replace(new RegExp(`^(o|a)?\\s*${pessoa}\\s+(ficou de|me deve|vai me|tem que me|prometeu)\\s+`, 'i'), '')
    .replace(/^me\s+/i, '');
  return `Oi, ${pessoa}! Tudo bem? Passando só pra lembrar: ${assunto.charAt(0).toLowerCase() + assunto.slice(1)} 🙏`;
}
