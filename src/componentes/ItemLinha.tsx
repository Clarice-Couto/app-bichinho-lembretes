import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { descreverQuando } from '../cerebro/entender';
import { useGuardados, type Guardado } from '../estado/guardados';
import { cores } from '../tema';

/** Uma linha de item: toque para resolver, segure (ou toque no lápis) para corrigir */
export function ItemLinha({ item, extra }: { item: Guardado; extra?: React.ReactNode }) {
  const { resolver, desfazer, agora } = useGuardados();
  const feito = !!item.resolvidoEm;
  const atrasado = !feito && item.tipo !== 'ideia' && item.quando && item.quando.getTime() < agora;
  const detalhes = [
    item.pessoa && `👤 ${item.pessoa}${item.direcao === 'me_devem' ? ' te deve' : ''}`,
    item.quando && `${atrasado ? '⚠️' : '⏰'} ${descreverQuando(item.quando, item.temHora, new Date(agora))}`,
  ].filter(Boolean);
  return (
    <View style={styles.item}>
      <Pressable
        onPress={() => (feito ? desfazer(item.id) : resolver(item.id))}
        onLongPress={() => router.push(`/editar/${item.id}`)}
        style={({ pressed }) => [styles.linha, pressed && { opacity: 0.7 }]}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: feito }}
        accessibilityHint="Toque para marcar como resolvido. Segure para corrigir."
      >
        <View style={[styles.check, feito && { backgroundColor: cores.verde, borderColor: cores.verde }]}>
          {feito && <Text style={styles.checkMarca}>✓</Text>}
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[styles.titulo, feito && styles.feito]}>{item.titulo}</Text>
          {detalhes.length > 0 && (
            <Text style={[styles.detalhe, atrasado && { color: '#C2413B' }]}>{detalhes.join('   ')}</Text>
          )}
        </View>
        <Pressable
          onPress={() => router.push(`/editar/${item.id}`)}
          hitSlop={10}
          accessibilityLabel="Corrigir"
          style={styles.lapis}
        >
          <Text style={{ fontSize: 16 }}>✏️</Text>
        </Pressable>
      </Pressable>
      {extra}
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    backgroundColor: cores.cartao,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: cores.borda,
    overflow: 'hidden',
  },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  check: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: cores.borda,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMarca: { color: '#fff', fontWeight: '900', fontSize: 14 },
  titulo: { fontSize: 16, color: cores.texto, fontWeight: '600' },
  feito: { textDecorationLine: 'line-through', color: cores.texto2 },
  detalhe: { fontSize: 13, color: cores.texto2 },
  lapis: { padding: 4, opacity: 0.6 },
});
