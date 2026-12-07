import { Redirect, router } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { descreverQuando } from '../../cerebro/entender';
import { Icone } from '../../componentes/Icone';
import { ItemLinha } from '../../componentes/ItemLinha';
import { Mandacaru } from '../../componentes/Mandacaru';
import { Botao, Grupo, Rotulo, estiloCampo } from '../../componentes/ui';
import { useGuardados, type Guardado } from '../../estado/guardados';
import { confirmacao, contador, rotuloTipo, saudacao } from '../../personalidade/falas';
import { corTipo, cores, fontes, texto } from '../../tema';
import { useVoz } from '../../voz/useVoz';

export default function Casa() {
  const { carregado, itens, pendentes, humor, guardar, ajustes, agora } = useGuardados();
  const [frase, setFrase] = useState('');
  const [semente] = useState(() => Math.random());
  const [ultimoId, setUltimoId] = useState<string | undefined>();
  const [resposta, setResposta] = useState('');
  const [dica, setDica] = useState(false);
  const campo = useRef<TextInputInstance>(null);

  // o item recém-guardado (sempre a versão mais nova, caso tenha sido corrigido)
  const ultimo: Guardado | undefined = itens.find((i) => i.id === ultimoId);

  const enviar = useCallback(
    (texto: string) => {
      const novo = guardar(texto);
      if (!novo) return;
      setUltimoId(novo.id);
      setResposta(confirmacao(novo));
      setFrase('');
      setDica(false);
    },
    [guardar],
  );

  const voz = useVoz(enviar);

  function falar() {
    if (voz.ouvindo) {
      voz.parar();
      return;
    }
    if (voz.disponivel) {
      voz.ouvir();
    } else {
      // sem módulo de voz (ex.: Expo Go): usa o microfone do teclado
      setDica(true);
      campo.current?.focus();
    }
  }

  if (!carregado) return <View style={styles.tela} />;
  if (!ajustes.boasVindasVisto) return <Redirect href="/boas-vindas" />;

  const fala = voz.ouvindo
    ? voz.parcial || 'Tô ouvindo… pode falar.'
    : voz.erro
      ? `Oxe, não consegui te ouvir (${voz.erro}). Tenta de novo ou digita.`
      : ultimo
        ? resposta
        : saudacao(humor, semente);

  const proximos = pendentes
    .filter((i) => i.quando && i.tipo !== 'ideia' && i.id !== ultimoId)
    .sort((a, b) => a.quando!.getTime() - b.quando!.getTime())
    .slice(0, 3);
  const semData = pendentes.filter((i) => !i.quando && i.tipo !== 'ideia' && i.id !== ultimoId).slice(0, 3);

  return (
    <SafeAreaView style={styles.tela} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
          <Pressable onPress={() => router.navigate('/guardados')} style={styles.topo}>
            <Text style={texto.subtitulo}>{ajustes.nome ? `Oi, ${ajustes.nome}` : 'Oi!'}</Text>
            <Text style={texto.apoio}>{contador(pendentes.length)}</Text>
          </Pressable>

          <View style={styles.balao}>
            <Text style={styles.fala}>{fala}</Text>
          </View>
          <View style={styles.pontaBalao} />

          <Pressable
            onPress={falar}
            accessibilityRole="button"
            accessibilityLabel={voz.ouvindo ? 'Parar de ouvir' : 'Falar com o Mandacaru'}
          >
            <Mandacaru humor={ultimo && !voz.ouvindo ? 'feliz' : humor} tamanho={ultimo ? 150 : 200} />
            <Text style={styles.toque}>{voz.ouvindo ? 'Toque para parar' : 'Toque no Mandacaru para falar'}</Text>
          </Pressable>

          {dica && (
            <View style={styles.dica}>
              <Icone nome="microfone" tamanho={18} cor={cores.verdeEscuro} />
              <Text style={styles.dicaTexto}>
                Use o microfone do teclado e fale comigo. A voz direto no app chega na versão instalada.
              </Text>
            </View>
          )}

          {ultimo && (
            <View style={styles.entendido}>
              <View style={styles.entendidoTopo}>
                <Text style={texto.secao}>Entendi assim</Text>
                <View style={styles.etiqueta}>
                  <View style={[styles.ponto, { backgroundColor: corTipo[ultimo.tipo] }]} />
                  <Text style={styles.etiquetaTexto}>{rotuloTipo(ultimo.tipo)}</Text>
                </View>
              </View>
              <Text style={styles.titulo}>{ultimo.titulo}</Text>
              {ultimo.pessoa && (
                <View style={styles.detalhe}>
                  <Icone nome="pessoa" tamanho={16} cor={cores.texto2} />
                  <Text style={texto.apoio}>
                    {ultimo.pessoa}
                    {ultimo.tipo === 'cobranca' ? (ultimo.direcao === 'me_devem' ? ' te deve' : ' (tu deve)') : ''}
                  </Text>
                </View>
              )}
              {ultimo.quando && (
                <View style={styles.detalhe}>
                  <Icone nome="relogio" tamanho={16} cor={cores.texto2} />
                  <Text style={texto.apoio}>{descreverQuando(ultimo.quando, ultimo.temHora, new Date(agora))}</Text>
                </View>
              )}
              <View style={styles.acoes}>
                <Botao rotulo="Tá certo" icone="check" onPress={() => setUltimoId(undefined)} estilo={{ flex: 1 }} />
                <Botao
                  rotulo="Corrigir"
                  tipo="secundario"
                  onPress={() => router.push(`/editar/${ultimo.id}`)}
                  estilo={{ flex: 1 }}
                />
              </View>
            </View>
          )}

          {!ultimo && proximos.length > 0 && (
            <View style={styles.lista}>
              <Rotulo>Próximos</Rotulo>
              <Grupo>
                {proximos.map((i) => (
                  <ItemLinha key={i.id} item={i} />
                ))}
              </Grupo>
            </View>
          )}
          {!ultimo && semData.length > 0 && (
            <View style={styles.lista}>
              <Rotulo>Sem data</Rotulo>
              <Grupo>
                {semData.map((i) => (
                  <ItemLinha key={i.id} item={i} />
                ))}
              </Grupo>
            </View>
          )}
        </ScrollView>

        <View style={styles.barra}>
          <TextInput
            ref={campo}
            style={styles.campo}
            value={frase}
            onChangeText={setFrase}
            placeholder="O que tu não quer esquecer?"
            placeholderTextColor={cores.texto2}
            onSubmitEditing={() => enviar(frase)}
            returnKeyType="send"
          />
          {frase.trim() ? (
            <Pressable
              onPress={() => enviar(frase)}
              style={({ pressed }) => [styles.mic, pressed && { opacity: 0.7 }]}
              accessibilityLabel="Guardar"
            >
              <Icone nome="enviar" tamanho={22} cor="#fff" traco={2.25} />
            </Pressable>
          ) : (
            <Pressable
              onPress={falar}
              style={({ pressed }) => [styles.mic, voz.ouvindo && styles.micAtivo, pressed && { opacity: 0.7 }]}
              accessibilityLabel="Falar"
            >
              <Icone nome={voz.ouvindo ? 'parar' : 'microfone'} tamanho={22} cor="#fff" traco={2} />
            </Pressable>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { alignItems: 'center', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 28 },
  topo: { alignSelf: 'stretch', gap: 2, marginBottom: 20 },
  balao: {
    backgroundColor: cores.cartao,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 18,
    maxWidth: 320,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: cores.borda,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  pontaBalao: {
    width: 14,
    height: 14,
    backgroundColor: cores.cartao,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: cores.borda,
    transform: [{ rotate: '45deg' }],
    marginTop: -8,
    marginBottom: 2,
  },
  fala: { fontSize: 17, color: cores.texto, textAlign: 'center', lineHeight: 24, fontFamily: fontes.regular },
  toque: { ...texto.pequeno, textAlign: 'center', marginTop: 4, color: cores.texto3 },
  dica: {
    marginTop: 12,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    backgroundColor: cores.verdeSuave,
    padding: 12,
    borderRadius: 12,
    alignSelf: 'stretch',
  },
  dicaTexto: { flex: 1, color: cores.verdeEscuro, fontSize: 14, lineHeight: 20, fontFamily: fontes.regular },
  entendido: {
    marginTop: 16,
    alignSelf: 'stretch',
    backgroundColor: cores.cartao,
    borderRadius: 16,
    padding: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: cores.borda,
    gap: 8,
  },
  entendidoTopo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  etiqueta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: cores.fundo,
  },
  ponto: { width: 7, height: 7, borderRadius: 4 },
  etiquetaTexto: { fontSize: 13, fontFamily: fontes.medio, color: cores.texto },
  titulo: { fontSize: 18, lineHeight: 24, fontFamily: fontes.semi, color: cores.texto, letterSpacing: -0.2 },
  detalhe: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  acoes: { flexDirection: 'row', gap: 10, marginTop: 8 },
  lista: { alignSelf: 'stretch' },
  barra: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: cores.borda,
    backgroundColor: cores.cartao,
  },
  campo: { ...estiloCampo, flex: 1, minWidth: 0, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 11, backgroundColor: cores.fundo },
  mic: {
    flexShrink: 0,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: cores.verdeEscuro,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micAtivo: { backgroundColor: cores.flor },
});
