import type { Humor } from '../../personalidade/falas';

/**
 * Mandacaru em pixel art.
 *
 * Em vez de desenhar cada pixel à mão, montamos o sprite com "pincéis":
 * corpo, braços, rosto, flor e vaso. O contorno escuro é calculado sozinho
 * em volta de tudo, como num sprite de jogo. Assim os 4 humores ficam
 * sempre com o mesmo estilo e qualquer ajuste vale para todos.
 */

export const LARGURA = 36;
export const ALTURA = 46;

export const PALETA = {
  O: '#1F2B22', // contorno
  D: '#2F6B3C', // verde sombra
  G: '#4C9A5B', // verde base
  L: '#74BF6E', // verde claro
  H: '#B4E39A', // brilho
  S: '#F6EBD6', // espinho
  s: '#C9D8B8', // espinho na sombra
  K: '#1E2A22', // olho / boca
  W: '#FFFFFF', // brilho do olho
  P: '#F59AAE', // bochecha
  F: '#F2668B', // flor
  f: '#C9416A', // flor sombra
  Y: '#FFD166', // miolo da flor / brilhinho
  R: '#E0956B', // borda do vaso (luz)
  T: '#C8754B', // vaso
  t: '#9C5233', // vaso sombra
  M: '#6B4A33', // terra
  B: '#7EC8E3', // lágrima
  X: '#E5484D', // marca de raiva
} as const;

export type Cor = keyof typeof PALETA;
export type Sprite = (Cor | null)[][];

function novaGrade(): Sprite {
  return Array.from({ length: ALTURA }, () => Array<Cor | null>(LARGURA).fill(null));
}

function px(g: Sprite, x: number, y: number, c: Cor) {
  if (x >= 1 && x < LARGURA - 1 && y >= 1 && y < ALTURA - 1) g[y][x] = c;
}

// ---------- corpo ----------

const CORPO_X0 = 12;
const CORPO_X1 = 23; // inclusive (12 px de largura)
const CORPO_Y0 = 8;
const CORPO_Y1 = 37;
// sombreamento por coluna, da esquerda para a direita: luz vem da esquerda
const SOMBRA_CORPO: Cor[] = ['L', 'H', 'L', 'G', 'G', 'G', 'G', 'G', 'G', 'D', 'G', 'D'];

function corpo(g: Sprite) {
  for (let y = CORPO_Y0; y <= CORPO_Y1; y++) {
    for (let x = CORPO_X0; x <= CORPO_X1; x++) {
      // topo arredondado
      const i = x - CORPO_X0;
      if (y === CORPO_Y0 && (i < 3 || i > 8)) continue;
      if (y === CORPO_Y0 + 1 && (i < 1 || i > 10)) continue;
      px(g, x, y, SOMBRA_CORPO[i]);
    }
  }
  // brilho do topo
  px(g, 14, CORPO_Y0 + 1, 'H');
  px(g, 15, CORPO_Y0, 'H');
  px(g, 13, CORPO_Y0 + 2, 'H');
  // espinhos nas costelas, alternando
  // fora da área do rosto, para a cara ficar limpa
  const espinhos: [number, number][] = [
    [12, 12], [23, 13], [17, 10], [20, 11], [12, 24], [23, 26], [16, 27], [20, 29], [12, 31], [18, 33], [23, 33], [14, 35],
  ];
  for (const [x, y] of espinhos) {
    const naSombra = x >= 21;
    px(g, x, y, naSombra ? 's' : 'S');
  }
}

// ---------- braços ----------

/** segmento horizontal de braço, 4 px de espessura, com volume */
function bracoH(g: Sprite, x0: number, x1: number, yTopo: number) {
  const linhas: Cor[] = ['L', 'G', 'G', 'D'];
  for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) {
    linhas.forEach((c, k) => px(g, x, yTopo + k, c));
  }
}

/** segmento vertical de braço, 4 px de espessura, com ponta arredondada no topo ou embaixo */
function bracoV(g: Sprite, xEsq: number, y0: number, y1: number, ponta: 'topo' | 'baixo' | 'nenhuma' = 'topo') {
  const colunas: Cor[] = ['L', 'H', 'G', 'D'];
  for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) {
    colunas.forEach((c, k) => px(g, xEsq + k, y, c));
  }
  const yPonta = ponta === 'topo' ? Math.min(y0, y1) : Math.max(y0, y1);
  if (ponta !== 'nenhuma') {
    g[yPonta][xEsq] = null;
    g[yPonta][xEsq + 3] = null;
  }
}

function bracos(g: Sprite, humor: Humor) {
  switch (humor) {
    case 'feliz': // comemorando, braços lá no alto
      bracoH(g, 8, 11, 17);
      bracoV(g, 6, 6, 20, 'topo');
      bracoH(g, 24, 27, 17);
      bracoV(g, 26, 6, 20, 'topo');
      break;
    case 'emburrado': // mãos na cintura
      bracoH(g, 8, 11, 19);
      bracoV(g, 7, 19, 29, 'nenhuma');
      bracoH(g, 8, 11, 26);
      bracoH(g, 24, 27, 19);
      bracoV(g, 25, 19, 29, 'nenhuma');
      bracoH(g, 24, 27, 26);
      // cotovelos arredondados
      g[19][7] = null;
      g[29][7] = null;
      g[19][28] = null;
      g[29][28] = null;
      break;
    case 'dramatico': // desmaiando: braços caídos
      bracoH(g, 8, 11, 20);
      bracoV(g, 7, 20, 32, 'baixo');
      bracoH(g, 24, 27, 20);
      bracoV(g, 25, 20, 32, 'baixo');
      break;
    default: // neutro: o mandacaru clássico
      bracoH(g, 9, 11, 22);
      bracoV(g, 7, 12, 25, 'topo');
      bracoH(g, 24, 26, 18);
      bracoV(g, 25, 9, 21, 'topo');
  }
}

// ---------- rosto ----------

function rosto(g: Sprite, humor: Humor) {
  const pts = (c: Cor, lista: [number, number][]) => lista.forEach(([x, y]) => px(g, x, y, c));
  switch (humor) {
    case 'feliz':
      pts('K', [[13, 17], [14, 16], [15, 16], [16, 17], [19, 17], [20, 16], [21, 16], [22, 17]]);
      pts('K', [[15, 20], [16, 20], [17, 20], [18, 20], [19, 20], [20, 20], [16, 21], [19, 21], [17, 22], [18, 22]]);
      pts('F', [[17, 21], [18, 21]]);
      pts('P', [[13, 19], [14, 19], [21, 19], [22, 19]]);
      break;
    case 'emburrado':
      pts('K', [[13, 13], [14, 13], [15, 14], [16, 14], [22, 13], [21, 13], [20, 14], [19, 14]]);
      pts('K', [[14, 16], [15, 16], [14, 17], [15, 17], [20, 16], [21, 16], [20, 17], [21, 17]]);
      pts('K', [[16, 20], [17, 20], [18, 20], [19, 20], [15, 21], [20, 21]]);
      break;
    case 'dramatico':
      pts('K', [[13, 15], [15, 15], [14, 16], [13, 17], [15, 17], [20, 15], [22, 15], [21, 16], [20, 17], [22, 17]]);
      pts('K', [[17, 20], [18, 20], [16, 21], [17, 21], [18, 21], [19, 21], [17, 22], [18, 22]]);
      pts('B', [[22, 18], [22, 19], [21, 20]]);
      break;
    default:
      pts('K', [[14, 15], [15, 15], [14, 16], [15, 16], [14, 17], [15, 17], [20, 15], [21, 15], [20, 16], [21, 16], [20, 17], [21, 17]]);
      pts('W', [[14, 15], [20, 15]]);
      pts('K', [[15, 20], [16, 21], [17, 21], [18, 21], [19, 21], [20, 20]]);
      pts('P', [[13, 19], [22, 19]]);
  }
}

// ---------- enfeites ----------

function flor(g: Sprite) {
  const pts = (c: Cor, lista: [number, number][]) => lista.forEach(([x, y]) => px(g, x, y, c));
  pts('F', [[17, 2], [18, 2], [17, 3], [15, 4], [15, 5], [20, 4], [16, 6], [19, 6]]);
  pts('f', [[18, 3], [16, 4], [16, 5], [19, 4], [20, 5], [19, 5]]);
  pts('Y', [[17, 4], [18, 4], [17, 5], [18, 5]]);
  pts('F', [[17, 6], [18, 6]]);
}

function brilhinhos(g: Sprite) {
  for (const [x, y] of [[4, 4], [31, 3], [3, 26], [32, 24]] as [number, number][]) {
    px(g, x, y, 'Y');
    px(g, x - 1, y, 'Y');
    px(g, x + 1, y, 'Y');
    px(g, x, y - 1, 'Y');
    px(g, x, y + 1, 'Y');
  }
}

function marcaDeRaiva(g: Sprite) {
  for (const [x, y] of [[27, 9], [29, 9], [28, 10], [27, 11], [29, 11]] as [number, number][]) px(g, x, y, 'X');
}

function vaso(g: Sprite) {
  // terra
  for (let x = 11; x <= 24; x++) px(g, x, 36, 'M');
  // borda
  for (let y = 37; y <= 39; y++) {
    for (let x = 9; x <= 26; x++) px(g, x, y, y === 37 ? 'R' : x >= 23 ? 't' : 'T');
  }
  // corpo do vaso, afinando para baixo
  for (let y = 40; y <= 44; y++) {
    const recuo = Math.floor((y - 40) / 2);
    for (let x = 11 + recuo; x <= 24 - recuo; x++) {
      px(g, x, y, x >= 22 - recuo ? 't' : x <= 12 + recuo ? 'R' : 'T');
    }
  }
  // listra decorativa (azulejo/renda)
  for (let x = 13; x <= 22; x += 3) px(g, x, 42, 'R');
}

function contorno(g: Sprite) {
  const original = g.map((linha) => [...linha]);
  for (let y = 0; y < ALTURA; y++) {
    for (let x = 0; x < LARGURA; x++) {
      if (original[y][x]) continue;
      const vizinhos = [
        original[y - 1]?.[x], original[y + 1]?.[x], original[y]?.[x - 1], original[y]?.[x + 1],
      ];
      if (vizinhos.some((v) => v && v !== 'Y')) g[y][x] = 'O';
    }
  }
}

export function criarSprite(humor: Humor): Sprite {
  const g = novaGrade();
  bracos(g, humor);
  corpo(g);
  rosto(g, humor);
  vaso(g);
  if (humor === 'feliz') flor(g);
  contorno(g);
  if (humor === 'feliz') brilhinhos(g);
  if (humor === 'emburrado') marcaDeRaiva(g);
  return g;
}

/** junta pixels vizinhos da mesma cor numa linha em retângulos (bem menos elementos para desenhar) */
export function retangulos(s: Sprite): { x: number; y: number; w: number; cor: Cor }[] {
  const out: { x: number; y: number; w: number; cor: Cor }[] = [];
  s.forEach((linha, y) => {
    let x = 0;
    while (x < linha.length) {
      const c = linha[x];
      if (!c) {
        x++;
        continue;
      }
      let w = 1;
      while (linha[x + w] === c) w++;
      out.push({ x, y, w, cor: c });
      x += w;
    }
  });
  return out;
}

export const SPRITES: Record<Humor, ReturnType<typeof retangulos>> = {
  neutro: retangulos(criarSprite('neutro')),
  feliz: retangulos(criarSprite('feliz')),
  emburrado: retangulos(criarSprite('emburrado')),
  dramatico: retangulos(criarSprite('dramatico')),
};
