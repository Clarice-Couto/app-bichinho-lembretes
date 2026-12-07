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
import { ItemLinha } from '../../componentes/ItemLinha';
import { Mandacaru } from '../../componentes/Mandacaru';
import { Botao, Rotulo } from '../../componentes/ui';
import { useGuardados, type Guardado } from '../../estado/guardados';
import { confirmacao, contador, rotuloTipo, saudacao } from '../../personalidade/falas';
import { corTipo, cores } from '../../tema';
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
    ? voz.parcial || 'Tô ouvindo… pode falar 👂'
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
          <Pressable onPress={() => router.navigate('/guardados')}>
            <Text style={styles.contador}>
              {ajustes.nome ? `Oi, ${ajustes.nome} · ` : ''}
              {contador(pendentes.length)}
            </Text>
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
            <Text style={styles.toque}>{voz.ouvindo ? 'toque para parar' : 'toque em mim para falar'}</Text>
          </Pressable>

          {dica && (
            <Text style={styles.dica}>
              Toca no 🎤 do teclado e fala comigo. A voz direto no app chega na versão instalada.
            </Text>
          )}

          {ultimo && (
            <View style={styles.entendido}>
              <Text style={styles.entendidoRotulo}>Entendi assim:</Text>
              <Text style={[styles.etiqueta, { backgroundColor: corTipo[ultimo.tipo] }]}>{rotuloTipo(ultimo.tipo)}</Text>
              <Text style={styles.titulo}>{ultimo.titulo}</Text>
              {ultimo.pessoa && (
                <Text style={styles.detalhe}>
                  👤 {ultimo.pessoa}
                  {ultimo.tipo === 'cobranca' ? (ultimo.direcao === 'me_devem' ? ' te deve' : ' (tu deve)') : ''}
                </Text>
              )}
              {ultimo.quando && (
                <Text style={styles.detalhe}>⏰ {descreverQuando(ultimo.quando, ultimo.temHora, new Date(agora))}</Text>
              )}
              <View style={styles.acoes}>
                <Botao rotulo="Tá certo ✓" onPress={() => setUltimoId(undefined)} estilo={{ flex: 1 }} />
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
              {proximos.map((i) => (
                <ItemLinha key={i.id} item={i} />
              ))}
            </View>
          )}
          {!ultimo && semData.length > 0 && (
            <View style={styles.lista}>
              <Rotulo>Sem data</Rotulo>
              {semData.map((i) => (
                <ItemLinha key={i.id} item={i} />
              ))}
            </View>
          )}
        </ScrollView>

        <View style={styles.barra}>
          <TextInput
            ref={campo}
            style={styles.campo}
            value={frase}
            onChangeText={setFrase}
            placeholder="Me conta o que tu não quer esquecer…"
            placeholderTextColor={cores.texto2}
            onSubmitEditing={() => enviar(frase)}
            returnKeyType="send"
          />
          {frase.trim() ? (
            <Pressable
              onPress={() => enviar(frase)}
              style={({ pressed }) => [styles.botao, pressed && { opacity: 0.7 }]}
              accessibilityLabel="Guardar"
            >
              <Text style={styles.botaoTexto}>Guardar</Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={falar}
              style={({ pressed }) => [styles.mic, voz.ouvindo && styles.micAtivo, pressed && { opacity: 0.7 }]}
              accessibilityLabel="Falar"
            >
              <Text style={{ fontSize: 22 }}>{voz.ouvindo ? '⏹️' : '🎤'}</Text>
            </Pressable>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 24 },
  contador: { color: cores.texto2, fontSize: 14, marginBottom: 16 },
  balao: {
    backgroundColor: cores.cartao,
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 18,
    maxWidth: 330,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  pontaBalao: {
    width: 16,
    height: 16,
    backgroundColor: cores.cartao,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: cores.borda,
    transform: [{ rotate: '45deg' }],
    marginTop: -9,
    marginBottom: 2,
  },
  fala: { fontSize: 18, color: cores.texto, textAlign: 'center', lineHeight: 25 },
  toque: { textAlign: 'center', color: cores.texto2, fontSize: 12, marginTop: 2 },
  dica: {
    marginTop: 10,
    color: cores.verdeEscuro,
    backgroundColor: '#E7F2E3',
    padding: 12,
    borderRadius: 12,
    textAlign: 'center',
    fontSize: 14,
  },
  entendido: {
    marginTop: 14,
    alignSelf: 'stretch',
    backgroundColor: cores.cartao,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: cores.borda,
    gap: 6,
  },
  entendidoRotulo: { color: cores.texto2, fontSize: 13, fontWeight: '600' },
  etiqueta: {
    alignSelf: 'flex-start',
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: 'hidden',
  },
  titulo: { fontSize: 17, fontWeight: '600', color: cores.texto },
  detalhe: { fontSize: 15, color: cores.texto2 },
  acoes: { flexDirection: 'row', gap: 10, marginTop: 8 },
  lista: { alignSelf: 'stretch', gap: 8 },
  barra: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: cores.borda,
    backgroundColor: cores.fundo,
  },
  campo: {
    flex: 1,
    minWidth: 0,
    backgroundColor: cores.cartao,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 12,
    fontSize: 16,
    color: cores.texto,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  botao: {
    flexShrink: 0,
    backgroundColor: cores.verdeEscuro,
    borderRadius: 999,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  botaoTexto: { color: '#fff', fontWeight: '700', fontSize: 15 },
  mic: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: cores.verdeEscuro,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micAtivo: { backgroundColor: cores.flor },
});
