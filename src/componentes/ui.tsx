import { Children, Fragment, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { cores, fontes, texto } from '../tema';
import { Icone, type NomeIcone } from './Icone';

export function Chip({
  rotulo,
  ativo,
  onPress,
  cor,
  contagem,
}: {
  rotulo: string;
  ativo: boolean;
  onPress: () => void;
  /** cor do pontinho que identifica o tipo */
  cor?: string;
  contagem?: number;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.chip, ativo && styles.chipAtivo, pressed && { opacity: 0.7 }]}
      accessibilityRole="button"
      accessibilityState={{ selected: ativo }}
    >
      {cor && <View style={[styles.ponto, { backgroundColor: cor }]} />}
      <Text style={[styles.chipTexto, ativo && { color: '#fff' }]}>{rotulo}</Text>
      {contagem !== undefined && (
        <Text style={[styles.chipContagem, ativo && { color: 'rgba(255,255,255,0.65)' }]}>{contagem}</Text>
      )}
    </Pressable>
  );
}

export function Botao({
  rotulo,
  onPress,
  tipo = 'principal',
  desativado,
  estilo,
  icone,
}: {
  rotulo: string;
  onPress: () => void;
  tipo?: 'principal' | 'secundario' | 'perigo' | 'texto';
  desativado?: boolean;
  estilo?: StyleProp<ViewStyle>;
  icone?: NomeIcone;
}) {
  const fundo =
    tipo === 'principal' ? cores.verdeEscuro : tipo === 'perigo' ? cores.perigo : tipo === 'texto' ? 'transparent' : cores.cartao;
  const corTexto = tipo === 'secundario' ? cores.texto : tipo === 'texto' ? cores.verdeEscuro : '#fff';
  return (
    <Pressable
      onPress={onPress}
      disabled={desativado}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.botao,
        { backgroundColor: fundo, opacity: desativado ? 0.4 : pressed ? 0.75 : 1 },
        tipo === 'secundario' && { borderWidth: 1, borderColor: cores.borda },
        tipo === 'texto' && { paddingVertical: 8, paddingHorizontal: 0, alignSelf: 'flex-start' },
        estilo,
      ]}
    >
      {icone && <Icone nome={icone} tamanho={18} cor={corTexto} />}
      <Text style={[styles.botaoTexto, { color: corTexto }, tipo === 'texto' && { fontSize: 15 }]}>{rotulo}</Text>
    </Pressable>
  );
}

export function Cartao({ children, estilo }: { children: ReactNode; estilo?: StyleProp<ViewStyle> }) {
  return <View style={[styles.cartao, estilo]}>{children}</View>;
}

/** Lista agrupada: um cartão com divisórias finas entre as linhas */
export function Grupo({ children, estilo }: { children: ReactNode; estilo?: StyleProp<ViewStyle> }) {
  const filhos = Children.toArray(children).filter(Boolean);
  return (
    <View style={[styles.grupo, estilo]}>
      {filhos.map((f, i) => (
        <Fragment key={i}>
          {i > 0 && <View style={styles.divisoria} />}
          {f}
        </Fragment>
      ))}
    </View>
  );
}

export function Rotulo({ children, estilo }: { children: ReactNode; estilo?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ marginTop: 24, marginBottom: 8, paddingHorizontal: 4 }, estilo]}>
      <Text style={texto.secao}>{children}</Text>
    </View>
  );
}

export function Cabecalho({ titulo, sub }: { titulo: string; sub?: string }) {
  return (
    <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 4 }}>
      <Text style={texto.titulo}>{titulo}</Text>
      {sub && <Text style={[texto.apoio, { marginTop: 2 }]}>{sub}</Text>}
    </View>
  );
}

export const estiloCampo = {
  backgroundColor: cores.cartao,
  borderRadius: 12,
  paddingHorizontal: 14,
  paddingVertical: 12,
  fontSize: 16,
  fontFamily: fontes.regular,
  color: cores.texto,
  borderWidth: 1,
  borderColor: cores.borda,
} as const;

export const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 34,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.cartao,
  },
  chipAtivo: { backgroundColor: cores.texto, borderColor: cores.texto },
  ponto: { width: 7, height: 7, borderRadius: 4 },
  chipTexto: { color: cores.texto, fontFamily: fontes.medio, fontSize: 14 },
  chipContagem: { color: cores.texto3, fontFamily: fontes.medio, fontSize: 13 },
  botao: {
    flexDirection: 'row',
    gap: 8,
    borderRadius: 12,
    minHeight: 50,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoTexto: { fontFamily: fontes.semi, fontSize: 16 },
  cartao: {
    backgroundColor: cores.cartao,
    borderRadius: 14,
    padding: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: cores.borda,
  },
  grupo: {
    backgroundColor: cores.cartao,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: cores.borda,
    overflow: 'hidden',
  },
  divisoria: { height: StyleSheet.hairlineWidth, backgroundColor: cores.borda, marginLeft: 50 },
});
