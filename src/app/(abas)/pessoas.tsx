import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ItemLinha } from '../../componentes/ItemLinha';
import { Botao, Cabecalho, Grupo } from '../../componentes/ui';
import { useGuardados, type Guardado } from '../../estado/guardados';
import { mensagemCobranca } from '../../personalidade/falas';
import { cores, fontes, texto } from '../../tema';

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
      <Cabecalho titulo="Pessoas" sub="Quem te pediu algo e quem ficou de te dar retorno" />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 24, paddingBottom: 32 }}>
        {nomes.length === 0 && (
          <Text style={styles.vazio}>
            Quando tu me contar algo tipo “a Maria me pediu o relatório” ou “o Pedro ficou de me mandar as fotos”, a
            pessoa aparece aqui.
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
                  <Grupo>
                    {euDevo.map((i) => (
                      <ItemLinha key={i.id} item={i} />
                    ))}
                  </Grupo>
                </>
              )}
              {meDevem.length > 0 && (
                <>
                  <Text style={styles.sub}>{nome} te deve</Text>
                  <Grupo>
                    {meDevem.map((i) => (
                      <ItemLinha
                        key={i.id}
                        item={i}
                        extra={
                          <View style={{ paddingLeft: 52, paddingBottom: 6, marginTop: -6 }}>
                            <Botao rotulo="Cobrar no WhatsApp" icone="mensagem" tipo="texto" onPress={() => cobrarNoWhatsApp(i)} />
                          </View>
                        }
                      />
                    ))}
                  </Grupo>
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
  vazio: { ...texto.apoio, fontSize: 15, padding: 24, textAlign: 'center' },
  pessoa: { gap: 8 },
  topo: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: cores.verdeSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetra: { color: cores.verdeEscuro, fontFamily: fontes.semi, fontSize: 15 },
  nome: { ...texto.subtitulo },
  sub: { ...texto.secao, marginTop: 4, paddingHorizontal: 4 },
});
