import { Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { descreverQuando, type Tipo } from '../cerebro/entender';
import { useGuardados, type Guardado } from '../estado/guardados';
import { rotuloTipo } from '../personalidade/falas';
import { corTipo, cores } from '../tema';

const ORDEM: Tipo[] = ['cobranca', 'tarefa', 'compra', 'ideia'];

function Item({ item }: { item: Guardado }) {
  const { resolver, desfazer, agora } = useGuardados();
  const feito = !!item.resolvidoEm;
  const atrasado = !feito && item.quando && item.quando.getTime() < agora;
  return (
    <Pressable
      onPress={() => (feito ? desfazer(item.id) : resolver(item.id))}
      style={({ pressed }) => [styles.item, pressed && { opacity: 0.7 }]}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: feito }}
    >
      <View style={[styles.check, feito && { backgroundColor: cores.verde, borderColor: cores.verde }]}>
        {feito && <Text style={styles.checkMarca}>✓</Text>}
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[styles.titulo, feito && styles.feito]}>{item.titulo}</Text>
        <Text style={[styles.detalhe, atrasado && { color: cores.flor }]}>
          {[item.pessoa && `👤 ${item.pessoa}`, item.quando && `⏰ ${descreverQuando(item.quando, item.temHora)}`]
            .filter(Boolean)
            .join('   ') || ' '}
        </Text>
      </View>
    </Pressable>
  );
}

export default function Guardados() {
  const { itens } = useGuardados();
  const secoes = ORDEM.map((tipo) => ({
    tipo,
    title: rotuloTipo(tipo),
    data: itens
      .filter((i) => i.tipo === tipo)
      .sort((a, b) => Number(!!a.resolvidoEm) - Number(!!b.resolvidoEm)),
  })).filter((s) => s.data.length > 0);

  return (
    <SafeAreaView style={styles.tela} edges={['top']}>
      <Text style={styles.cabecalho}>Guardados</Text>
      {secoes.length === 0 ? (
        <Text style={styles.vazio}>Nada guardado ainda. Vai lá na Casa e me conta alguma coisa 🌵</Text>
      ) : (
        <SectionList
          sections={secoes}
          keyExtractor={(i) => i.id}
          renderItem={({ item }) => <Item item={item} />}
          renderSectionHeader={({ section }) => (
            <Text style={[styles.secao, { color: corTipo[section.tipo] }]}>{section.title}</Text>
          )}
          contentContainerStyle={{ padding: 16, gap: 8 }}
          stickySectionHeadersEnabled={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  cabecalho: { fontSize: 28, fontWeight: '800', color: cores.texto, paddingHorizontal: 16, paddingTop: 12 },
  vazio: { color: cores.texto2, fontSize: 16, padding: 24, textAlign: 'center', lineHeight: 23 },
  secao: { fontSize: 13, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1, marginTop: 12 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: cores.cartao,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: cores.borda,
  },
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
});
