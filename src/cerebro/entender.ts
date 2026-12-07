/**
 * O "cérebro" do Mandacaru.
 *
 * Recebe uma frase em português (digitada ou falada) e descobre:
 * - o TIPO (tarefa, cobrança, ideia ou compra)
 * - QUEM está envolvido (ex.: "a Maria me pediu...")
 * - QUANDO (ex.: "amanhã às 15h", "até sexta", "daqui a 2 horas")
 *
 * Tudo com regras simples, sem internet e sem IA paga.
 */

export type Tipo = 'tarefa' | 'cobranca' | 'ideia' | 'compra';

/** numa cobrança: eu devo algo para a pessoa, ou a pessoa me deve algo */
export type Direcao = 'eu_devo' | 'me_devem';

export interface Entendimento {
  original: string;
  titulo: string;
  tipo: Tipo;
  pessoa?: string;
  direcao?: Direcao;
  quando?: Date;
  /** true quando a pessoa disse um horário; false quando só disse o dia */
  temHora: boolean;
}

const HORA_PADRAO = 9;

const DIAS_SEMANA: Record<string, number> = {
  domingo: 0,
  segunda: 1,
  terca: 2,
  quarta: 3,
  quinta: 4,
  sexta: 5,
  sabado: 6,
};

const NUMEROS: Record<string, number> = {
  um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5,
  seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12,
  quinze: 15, vinte: 20, trinta: 30,
};

const PESSOAS_COMUNS = [
  'chefe', 'gestor', 'gestora', 'mae', 'pai', 'professor', 'professora',
  'cliente', 'namorado', 'namorada', 'marido', 'esposa', 'vizinho', 'vizinha',
];

/** minúsculas e sem acento, mantendo o mesmo tamanho da frase original */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

function numero(palavra: string): number | undefined {
  if (/^\d+$/.test(palavra)) return parseInt(palavra, 10);
  return NUMEROS[palavra];
}

interface Trecho {
  inicio: number;
  fim: number;
}

function descobrirQuando(
  norm: string,
  agora: Date,
): { quando?: Date; temHora: boolean; trechos: Trecho[] } {
  const trechos: Trecho[] = [];
  let dia: Date | undefined;
  let hora: number | undefined;
  let minuto = 0;
  let relativo: Date | undefined;

  const marcar = (m: RegExpExecArray) =>
    trechos.push({ inicio: m.index, fim: m.index + m[0].length });

  // "daqui a 2 horas", "daqui a meia hora", "em 10 minutos"
  let m = /\b(?:daqui a|daqui|em)\s+(meia|\d+|[a-z]+)\s+(minutos?|horas?|dias?)\b/.exec(norm);
  if (m) {
    const n = m[1] === 'meia' ? 0.5 : numero(m[1]);
    if (n !== undefined) {
      const ms = m[2].startsWith('min') ? 60_000 : m[2].startsWith('hora') ? 3_600_000 : 86_400_000;
      relativo = new Date(agora.getTime() + n * ms);
      marcar(m);
    }
  }
  if (!relativo) {
    m = /\bdaqui a meia hora\b/.exec(norm);
    if (m) {
      relativo = new Date(agora.getTime() + 30 * 60_000);
      marcar(m);
    }
  }
  if (relativo) {
    return { quando: relativo, temHora: true, trechos };
  }

  // dia
  const base = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
  m = /\b(?:ate\s+)?depois de amanha\b/.exec(norm);
  if (m) {
    dia = new Date(base);
    dia.setDate(dia.getDate() + 2);
    marcar(m);
  }
  if (!dia) {
    m = /\b(?:ate\s+)?amanha\b/.exec(norm);
    if (m) {
      dia = new Date(base);
      dia.setDate(dia.getDate() + 1);
      marcar(m);
    }
  }
  if (!dia) {
    m = /\b(?:ate\s+)?hoje\b/.exec(norm);
    if (m) {
      dia = new Date(base);
      marcar(m);
    }
  }
  if (!dia) {
    m = /\b(?:ate\s+|na\s+|no\s+|nessa\s+|nesse\s+|essa\s+|esse\s+)?(?:a\s+|o\s+)?(domingo|segunda|terca|quarta|quinta|sexta|sabado)(?:-feira| feira)?(?:\s+que vem)?\b/.exec(norm);
    if (m) {
      const alvo = DIAS_SEMANA[m[1]];
      let diff = (alvo - base.getDay() + 7) % 7;
      if (m[0].endsWith('que vem') && diff === 0) diff = 7;
      dia = new Date(base);
      dia.setDate(dia.getDate() + diff);
      marcar(m);
    }
  }
  if (!dia) {
    m = /\b(?:ate\s+)?(?:o\s+)?fim do mes\b/.exec(norm);
    if (m) {
      dia = new Date(base.getFullYear(), base.getMonth() + 1, 0);
      marcar(m);
    }
  }
  if (!dia) {
    m = /\b(?:ate\s+)?(?:a\s+)?semana que vem\b/.exec(norm);
    if (m) {
      const diff = ((1 - base.getDay() + 7) % 7) || 7;
      dia = new Date(base);
      dia.setDate(dia.getDate() + diff);
      marcar(m);
    }
  }
  if (!dia) {
    m = /\b(?:ate\s+)?(?:o\s+|no\s+)?dia\s+(\d{1,2})\b/.exec(norm);
    if (m) {
      const d = parseInt(m[1], 10);
      if (d >= 1 && d <= 31) {
        dia = new Date(base.getFullYear(), base.getMonth(), d);
        if (dia < base) dia = new Date(base.getFullYear(), base.getMonth() + 1, d);
        marcar(m);
      }
    }
  }

  // hora
  m = /\b(?:as|a|para as|pras|ate as)?\s*(\d{1,2})(?:[:h](\d{2})|\s*h(?:oras?)?|\s+horas?)\b/.exec(norm);
  if (m) {
    const h = parseInt(m[1], 10);
    if (h <= 23) {
      hora = h;
      minuto = m[2] ? parseInt(m[2], 10) : 0;
      marcar(m);
    }
  }
  if (hora === undefined) {
    m = /\b(?:ao |a )?meio[- ]dia\b/.exec(norm);
    if (m) {
      hora = 12;
      marcar(m);
    }
  }
  if (hora === undefined) {
    m = /\b(?:de|pela|a|na)\s+(manha|tarde|noite)\b/.exec(norm);
    if (m) {
      hora = { manha: 9, tarde: 15, noite: 20 }[m[1] as 'manha' | 'tarde' | 'noite'];
      marcar(m);
    }
  }

  if (!dia && hora === undefined) return { temHora: false, trechos };

  if (!dia) {
    // só falou a hora: hoje, ou amanhã se a hora já passou
    dia = new Date(base);
    const tentativa = new Date(dia);
    tentativa.setHours(hora!, minuto);
    if (tentativa <= agora) dia.setDate(dia.getDate() + 1);
  }

  const quando = new Date(dia);
  quando.setHours(hora ?? HORA_PADRAO, hora !== undefined ? minuto : 0, 0, 0);
  return { quando, temHora: hora !== undefined, trechos };
}

function descobrirPessoa(original: string, norm: string): { pessoa?: string; trechos: Trecho[] } {
  const nome = '([A-ZÀ-Ý][a-zà-ÿ]+(?:\\s+[A-ZÀ-Ý][a-zà-ÿ]+)?)';
  const padroes: RegExp[] = [
    // "O Pedro ficou de me mandar", "a Ana me deve", "o João vai me pagar"
    new RegExp(`(?:^|\\s)(?:[oa]\\s+)?${nome}\\s+(?:ficou de|me deve|vai me|tem que me|prometeu)\\b`),
    // "A Maria me pediu", "Maria quer", "o João cobrou"
    new RegExp(`(?:^|\\s)(?:[oa]\\s+)?${nome}\\s+(?:me\\s+)?(?:pediu|pede|cobrou|cobra|quer|mandou|precisa)\\b`),
    // "prometi pra Maria", "devo pro João", "entregar para a Ana"
    new RegExp(`\\b(?:prometi|devo|entregar|mandar|enviar|responder|ligar)\\b[^.]*?\\b(?:pr[oa]|para\\s+[oa]|para|ao|à)\\s+${nome}`),
  ];
  for (const p of padroes) {
    const m = p.exec(original);
    if (m && !/^(Eu|Tenho|Preciso|Lembrar|Me|Tive|Comprar)$/.test(m[1])) {
      return { pessoa: m[1], trechos: [] };
    }
  }
  const comum = new RegExp(
    `\\b(?:o|a|meu|minha)\\s+(${PESSOAS_COMUNS.join('|')})\\b(?=\\s+(?:me\\s+)?(?:pediu|pede|cobrou|cobra|quer|mandou|precisa))`,
  ).exec(norm);
  if (comum) {
    const palavra = original.substr(comum.index, comum[0].length).split(/\s+/).pop()!;
    return { pessoa: palavra.charAt(0).toUpperCase() + palavra.slice(1), trechos: [] };
  }
  return { trechos: [] };
}

function descobrirDirecao(norm: string): Direcao {
  return /\b(ficou de|me deve|vai me|tem que me|prometeu me|prometeu)\b/.test(norm) ? 'me_devem' : 'eu_devo';
}

function descobrirTipo(norm: string, pessoa?: string): Tipo {
  if (/\b(tive uma ideia|ideia|e se eu|pensei em|seria legal)\b/.test(norm)) return 'ideia';
  if (/\b(comprar|compra|acabou o|acabou a|falta comprar)\b/.test(norm)) return 'compra';
  if (pessoa) return 'cobranca';
  if (/\b(me pediu|me cobrou|prometi|devo)\b/.test(norm)) return 'cobranca';
  return 'tarefa';
}

function limparTitulo(original: string, trechos: Trecho[]): string {
  let texto = original;
  // remove os trechos de data/hora, do fim para o começo, para não bagunçar as posições
  [...trechos]
    .sort((a, b) => b.inicio - a.inicio)
    .forEach(({ inicio, fim }) => {
      texto = texto.slice(0, inicio) + ' ' + texto.slice(fim);
    });
  texto = texto
    .replace(/^\s*(me\s+)?(lembra|lembre|lembrar)(\s+(de|que))?\s+/i, '')
    .replace(/^\s*(eu\s+)?(tenho que|preciso|tive uma ideia:?|ideia:?)\s+/i, '')
    .replace(/\s+([,.!?])/g, '$1')
    .replace(/[\s,]+$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function entender(frase: string, agora: Date = new Date()): Entendimento {
  const original = frase.trim().replace(/\s+/g, ' ');
  const norm = normalizar(original);
  const { quando, temHora, trechos } = descobrirQuando(norm, agora);
  const { pessoa } = descobrirPessoa(original, norm);
  const tipo = descobrirTipo(norm, pessoa);
  const titulo = limparTitulo(original, trechos) || original;
  const direcao = tipo === 'cobranca' ? descobrirDirecao(norm) : undefined;
  return { original, titulo, tipo, pessoa, direcao, quando, temHora };
}

const NOMES_DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

/** "hoje às 15h", "amanhã", "sexta (12/12) às 9h30" */
export function descreverQuando(quando: Date, temHora: boolean, agora: Date = new Date()): string {
  const hoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
  const dia = new Date(quando.getFullYear(), quando.getMonth(), quando.getDate());
  const diff = Math.round((dia.getTime() - hoje.getTime()) / 86_400_000);
  let texto: string;
  if (diff === 0) texto = 'hoje';
  else if (diff === 1) texto = 'amanhã';
  else if (diff > 1 && diff < 7) texto = NOMES_DIAS[dia.getDay()];
  else texto = `dia ${String(dia.getDate()).padStart(2, '0')}/${String(dia.getMonth() + 1).padStart(2, '0')}`;
  if (temHora) {
    const h = quando.getHours();
    const min = quando.getMinutes();
    texto += ` às ${h}h${min ? String(min).padStart(2, '0') : ''}`;
  }
  return texto;
}
