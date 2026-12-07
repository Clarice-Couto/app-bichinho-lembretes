import type { TextStyle } from 'react-native';

export const cores = {
  fundo: '#F6F4EF',
  cartao: '#FFFFFF',
  verde: '#3E8150',
  verdeEscuro: '#24573A',
  verdeSuave: '#E8F0E9',
  terracota: '#B0623C',
  flor: '#D9476B',
  perigo: '#B83A34',
  texto: '#1B1F1C',
  texto2: '#6D726E',
  texto3: '#A2A6A2',
  borda: '#E6E2D9',
  linha: '#EEEBE4',
};

export const corTipo = {
  tarefa: '#3E8150',
  cobranca: '#B0623C',
  ideia: '#7460BF',
  compra: '#3B7397',
} as const;

export const fontes = {
  regular: 'Inter_400Regular',
  medio: 'Inter_500Medium',
  semi: 'Inter_600SemiBold',
  negrito: 'Inter_700Bold',
} as const;

/** Escala tipográfica do app */
export const texto = {
  titulo: { fontFamily: fontes.negrito, fontSize: 30, letterSpacing: -0.8, color: cores.texto },
  subtitulo: { fontFamily: fontes.semi, fontSize: 18, letterSpacing: -0.3, color: cores.texto },
  corpo: { fontFamily: fontes.regular, fontSize: 16, lineHeight: 22, color: cores.texto },
  corpoForte: { fontFamily: fontes.medio, fontSize: 16, lineHeight: 22, color: cores.texto },
  apoio: { fontFamily: fontes.regular, fontSize: 14, lineHeight: 20, color: cores.texto2 },
  pequeno: { fontFamily: fontes.medio, fontSize: 12, color: cores.texto2 },
  secao: { fontFamily: fontes.semi, fontSize: 13, color: cores.texto2, letterSpacing: 0.1 },
} satisfies Record<string, TextStyle>;
