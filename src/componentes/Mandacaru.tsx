import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import type { Humor } from '../personalidade/falas';

/**
 * Mandacaru provisório, desenhado em código (vetor).
 * Vai ser trocado pela arte final na semana 2, mantendo os mesmos 4 humores.
 */

const VERDE = '#4C9A5B';
const VERDE_ESCURO = '#2F6B3C';
const TERRACOTA = '#C8754B';
const AREIA = '#E9C9A0';
const FLOR = '#F2668B';
const OLHO = '#1E2A22';

const BRACOS: Record<Humor, { esquerdo: string; direito: string }> = {
  // braços clássicos do mandacaru: para fora e para cima
  neutro: { esquerdo: 'M72 128 H48 V92', direito: 'M128 112 H152 V78' },
  // comemorando: braços bem altos
  feliz: { esquerdo: 'M72 118 L44 96 V52', direito: 'M128 118 L156 96 V52' },
  // mão na cintura: cobrando
  emburrado: { esquerdo: 'M72 120 L46 138 L70 156', direito: 'M128 120 L154 138 L130 156' },
  // drama: um braço na testa, o outro caído
  dramatico: { esquerdo: 'M72 130 L50 150 V176', direito: 'M128 104 L150 82 Q128 52 104 70' },
};

function Rosto({ humor }: { humor: Humor }) {
  switch (humor) {
    case 'feliz':
      return (
        <G>
          <Path d="M84 96 Q90 88 96 96" stroke={OLHO} strokeWidth={3.5} fill="none" strokeLinecap="round" />
          <Path d="M104 96 Q110 88 116 96" stroke={OLHO} strokeWidth={3.5} fill="none" strokeLinecap="round" />
          <Path d="M88 108 Q100 122 112 108 Z" fill={OLHO} />
          <Ellipse cx={80} cy={108} rx={6} ry={3.5} fill={FLOR} opacity={0.5} />
          <Ellipse cx={120} cy={108} rx={6} ry={3.5} fill={FLOR} opacity={0.5} />
        </G>
      );
    case 'emburrado':
      return (
        <G>
          <Path d="M82 86 L96 92" stroke={OLHO} strokeWidth={3.5} strokeLinecap="round" />
          <Path d="M118 86 L104 92" stroke={OLHO} strokeWidth={3.5} strokeLinecap="round" />
          <Circle cx={90} cy={98} r={4} fill={OLHO} />
          <Circle cx={110} cy={98} r={4} fill={OLHO} />
          <Path d="M90 116 Q100 108 110 116" stroke={OLHO} strokeWidth={3.5} fill="none" strokeLinecap="round" />
        </G>
      );
    case 'dramatico':
      return (
        <G>
          <Path d="M85 94 L95 100 M95 94 L85 100" stroke={OLHO} strokeWidth={3} strokeLinecap="round" />
          <Path d="M105 94 L115 100 M115 94 L105 100" stroke={OLHO} strokeWidth={3} strokeLinecap="round" />
          <Ellipse cx={100} cy={116} rx={6} ry={7} fill={OLHO} />
          <Path d="M118 104 Q121 110 118 113 Q115 110 118 104 Z" fill="#7EC8E3" />
        </G>
      );
    default:
      return (
        <G>
          <Circle cx={90} cy={96} r={4.5} fill={OLHO} />
          <Circle cx={110} cy={96} r={4.5} fill={OLHO} />
          <Circle cx={91.5} cy={94.5} r={1.4} fill="#fff" />
          <Circle cx={111.5} cy={94.5} r={1.4} fill="#fff" />
          <Path d="M92 110 Q100 116 108 110" stroke={OLHO} strokeWidth={3.5} fill="none" strokeLinecap="round" />
        </G>
      );
  }
}

const ESPINHOS = [
  [78, 140], [92, 160], [108, 150], [122, 170], [84, 180], [116, 132], [100, 186], [80, 62], [120, 66],
];

export function Mandacaru({ humor, tamanho = 220 }: { humor: Humor; tamanho?: number }) {
  const bracos = BRACOS[humor];
  // murchinho no drama: o corpo inclina um pouco
  const inclinacao = humor === 'dramatico' ? 'rotate(-6 100 200)' : undefined;
  return (
    <Svg width={tamanho} height={tamanho * 1.15} viewBox="0 0 200 230" accessibilityLabel={`Mandacaru ${humor}`}>
      <Ellipse cx={100} cy={206} rx={78} ry={14} fill={AREIA} />
      <G transform={inclinacao}>
        <Path d={bracos.esquerdo} stroke={VERDE} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <Path d={bracos.direito} stroke={VERDE} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <Rect x={70} y={44} width={60} height={162} rx={30} fill={VERDE} />
        <Path d="M100 52 V198" stroke={VERDE_ESCURO} strokeWidth={2} opacity={0.35} />
        {ESPINHOS.map(([x, y]) => (
          <Path
            key={`${x}-${y}`}
            d={`M${x} ${y} l-4 -3 M${x} ${y} l4 -3`}
            stroke={humor === 'emburrado' ? VERDE_ESCURO : '#F6EBD6'}
            strokeWidth={humor === 'emburrado' ? 2.2 : 1.6}
            strokeLinecap="round"
          />
        ))}
        <Rosto humor={humor} />
        {humor === 'feliz' && (
          <G>
            {[0, 72, 144, 216, 288].map((a) => (
              <Ellipse key={a} cx={100} cy={30} rx={7} ry={12} fill={FLOR} transform={`rotate(${a} 100 40)`} />
            ))}
            <Circle cx={100} cy={40} r={6} fill="#FFD166" />
          </G>
        )}
      </G>
      <Path d="M58 204 H142 L134 226 H66 Z" fill={TERRACOTA} />
    </Svg>
  );
}
