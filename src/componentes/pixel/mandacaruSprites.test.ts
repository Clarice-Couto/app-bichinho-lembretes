import { describe, expect, test } from '@jest/globals';
import { ALTURA, LARGURA, criarSprite } from './mandacaruSprites';

describe('sprites do Mandacaru', () => {
  test.each(['neutro', 'feliz', 'emburrado', 'dramatico'] as const)('%s tem o tamanho certo e contorno', (humor) => {
    const s = criarSprite(humor);
    expect(s).toHaveLength(ALTURA);
    s.forEach((linha) => expect(linha).toHaveLength(LARGURA));
    const cores = new Set(s.flat().filter(Boolean));
    expect(cores.has('O')).toBe(true); // contorno
    expect(cores.has('K')).toBe(true); // rosto
  });

  test('só o feliz tem flor', () => {
    expect(criarSprite('feliz').flat()).toContain('Y');
    expect(criarSprite('neutro').flat()).not.toContain('Y');
  });
});
