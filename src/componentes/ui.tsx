import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { cores } from '../tema';

export function Chip({ rotulo, ativo, onPress, cor }: { rotulo: string; ativo: boolean; onPress: () => void; cor?: string }) {
  const c = cor ?? cores.verdeEscuro;
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, ativo ? { backgroundColor: c, borderColor: c } : null]}
      accessibilityRole="button"
      accessibilityState={{ selected: ativo }}
    >
      <Text style={[styles.chipTexto, ativo && { color: '#fff' }]}>{rotulo}</Text>
    </Pressable>
  );
}

export function Botao({
  rotulo,
  onPress,
  tipo = 'principal',
  desativado,
  estilo,
}: {
  rotulo: string;
  onPress: () => void;
  tipo?: 'principal' | 'secundario' | 'perigo';
  desativado?: boolean;
  estilo?: StyleProp<ViewStyle>;
}) {
  const fundo = tipo === 'principal' ? cores.verdeEscuro : tipo === 'perigo' ? '#C2413B' : cores.cartao;
  const texto = tipo === 'secundario' ? cores.texto : '#fff';
  return (
    <Pressable
      onPress={onPress}
      disabled={desativado}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.botao,
        { backgroundColor: fundo, opacity: desativado ? 0.4 : pressed ? 0.75 : 1 },
        tipo === 'secundario' && { borderWidth: 1, borderColor: cores.borda },
        estilo,
      ]}
    >
      <Text style={[styles.botaoTexto, { color: texto }]}>{rotulo}</Text>
    </Pressable>
  );
}

export function Cartao({ children, estilo }: { children: ReactNode; estilo?: StyleProp<ViewStyle> }) {
  return <View style={[styles.cartao, estilo]}>{children}</View>;
}

export function Rotulo({ children }: { children: ReactNode }) {
  return <Text style={styles.rotulo}>{children}</Text>;
}

export const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.cartao,
  },
  chipTexto: { color: cores.texto, fontWeight: '600', fontSize: 14 },
  botao: { borderRadius: 14, paddingVertical: 14, paddingHorizontal: 18, alignItems: 'center' },
  botaoTexto: { fontWeight: '700', fontSize: 16 },
  cartao: {
    backgroundColor: cores.cartao,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  rotulo: {
    fontSize: 13,
    fontWeight: '800',
    color: cores.texto2,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 18,
    marginBottom: 8,
  },
});
