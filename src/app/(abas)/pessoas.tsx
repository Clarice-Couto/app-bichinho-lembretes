import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ItemLinha } from '../../componentes/ItemLinha';
import { Botao } from '../../componentes/ui';
import { useGuardados, type Guardado } from '../../estado/guardados';
import { mensagemCobranca } from '../../personalidade/falas';
import { cores } from '../../tema';

async function cobrarNoWhatsApp(item: Guardado) {
  const texto = encodeURIComponent(mensagemCobranca(item.pessoa!, item.titulo));
  try {
    await Linking.openURL(`whatsapp://send?text=${texto}`);
  } catch {
    await Linking.openURL(`https://wa.me/?text=${texto}`);
  }
}

export default function Pessoas() {
  const { pendentes } = useGuardados();
  const comPessoa = pendentes.filter((i) => i.pessoa);
  const nomes = [...new Set(comPessoa.map((i) => i.pessoa!))].sort((a, b) => a.localeCompare(b));

  return (
    <SafeAreaView style={styles.tela} edges={['top']}>
      <Text style={styles.cabecalho}>Pessoas</Text>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 18 }}>
        {nomes.length === 0 && (
          <Text style={styles.vazio}>
            Quando tu me contar algo tipo “a Maria me pediu o relatório” ou “o Pedro ficou de me mandar as fotos”, a
            pessoa aparece aqui 👥
          </Text>
        )}
        {nomes.map((nome) => {
          const doNome = comPessoa.filter((i) => i.pessoa === nome);
          const euDevo = doNome.filter((i) => i.direcao !== 'me_devem');
          const meDevem = doNome.filter((i) => i.direcao === 'me_devem');
          return (
            <View key={nome} style={styles.pessoa}>
              <View style={styles.topo}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarLetra}>{nome.charAt(0)}</Text>
                </View>
                <Text style={styles.nome}>{nome}</Text>
              </View>
              {euDevo.length > 0 && (
                <>
                  <Text style={styles.sub}>Tu deve pra {nome}</Text>
                  {euDevo.map((i) => (
                    <ItemLinha key={i.id} item={i} />
                  ))}
                </>
              )}
              {meDevem.length > 0 && (
                <>
                  <Text style={styles.sub}>{nome} te deve</Text>
                  {meDevem.map((i) => (
                    <ItemLinha
                      key={i.id}
                      item={i}
                      extra={
                        <View style={{ paddingHorizontal: 14, paddingBottom: 14 }}>
                          <Botao rotulo="💬 Cobrar no WhatsApp" tipo="secundario" onPress={() => cobrarNoWhatsApp(i)} />
                        </View>
                      }
                    />
                  ))}
                </>
              )}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  cabecalho: { fontSize: 28, fontWeight: '800', color: cores.texto, paddingHorizontal: 16, paddingTop: 12 },
  vazio: { color: cores.texto2, fontSize: 16, padding: 16, textAlign: 'center', lineHeight: 23 },
  pessoa: { gap: 8 },
  topo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: cores.terracota,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetra: { color: '#fff', fontWeight: '800', fontSize: 16 },
  nome: { fontSize: 20, fontWeight: '800', color: cores.texto },
  sub: { color: cores.texto2, fontWeight: '700', fontSize: 13, marginTop: 4 },
});
