import { useEffect, useState } from 'react';
import { Animated, Easing } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import type { Humor } from '../personalidade/falas';
import { ALTURA, LARGURA, PALETA, SPRITES } from './pixel/mandacaruSprites';

/**
 * O Mandacaru em pixel art, com um "respirar" de 2 quadros como em jogo antigo.
 * Os sprites ficam em ./pixel/mandacaruSprites.ts.
 */
export function Mandacaru({ humor, tamanho = 220 }: { humor: Humor; tamanho?: number }) {
  // escala inteira por pixel, para nunca ficar borrado
  const escala = Math.max(1, Math.floor(tamanho / LARGURA));
  const largura = LARGURA * escala;
  const altura = ALTURA * escala;

  const [pulo] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const passo = humor === 'feliz' ? 260 : humor === 'dramatico' ? 900 : 600;
    const altoDoPulo = humor === 'feliz' ? -2 : -1;
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulo, { toValue: altoDoPulo * escala, duration: 0, delay: passo, useNativeDriver: true, easing: Easing.step0 }),
        Animated.timing(pulo, { toValue: 0, duration: 0, delay: passo, useNativeDriver: true, easing: Easing.step0 }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [humor, escala, pulo]);

  return (
    <Animated.View style={{ transform: [{ translateY: pulo }] }} accessibilityLabel={`Mandacaru ${humor}`}>
      <Svg width={largura} height={altura} viewBox={`0 0 ${LARGURA} ${ALTURA}`}>
        {/* +0.04 cobre as frestinhas de antisserrilhado entre pixels vizinhos */}
        {SPRITES[humor].map((r) => (
          <Rect key={`${r.x}-${r.y}`} x={r.x} y={r.y} width={r.w + 0.04} height={1.04} fill={PALETA[r.cor]} />
        ))}
      </Svg>
    </Animated.View>
  );
}
