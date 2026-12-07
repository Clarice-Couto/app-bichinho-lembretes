import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { descreverQuando } from '../cerebro/entender';
import { Mandacaru } from '../componentes/Mandacaru';
import { useGuardados, type Guardado } from '../estado/guardados';
import { confirmacao, contador, rotuloTipo, saudacao } from '../personalidade/falas';
import { corTipo, cores } from '../tema';

export default function Casa() {
  const { pendentes, humor, guardar } = useGuardados();
  const [frase, setFrase] = useState('');
  const [semente] = useState(() => Math.random());
  const [ultimo, setUltimo] = useState<Guardado | undefined>();
  const [respostaUltimo, setRespostaUltimo] = useState('');

  // logo depois de anotar, ele confirma; no resto do tempo, comenta conforme o humor
  const fala = ultimo ? respostaUltimo : saudacao(humor, semente);

  function enviar() {
    const novo = guardar(frase);
    if (!novo) return;
    setUltimo(novo);
    setRespostaUltimo(confirmacao(novo));
    setFrase('');
  }

  return (
    <SafeAreaView style={styles.tela} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
          <Text style={styles.contador}>{contador(pendentes.length)}</Text>

          <View style={styles.balao}>
            <Text style={styles.fala}>{fala}</Text>
          </View>
          <View style={styles.pontaBalao} />

          <Mandacaru humor={ultimo ? 'feliz' : humor} />

          {ultimo && (
            <View style={styles.entendido}>
              <Text style={[styles.etiqueta, { backgroundColor: corTipo[ultimo.tipo] }]}>{rotuloTipo(ultimo.tipo)}</Text>
              <Text style={styles.titulo}>{ultimo.titulo}</Text>
              {ultimo.pessoa && <Text style={styles.detalhe}>👤 {ultimo.pessoa}</Text>}
              {ultimo.quando && <Text style={styles.detalhe}>⏰ {descreverQuando(ultimo.quando, ultimo.temHora)}</Text>}
            </View>
          )}
        </ScrollView>

        <View style={styles.barra}>
          <TextInput
            style={styles.campo}
            value={frase}
            onChangeText={(t) => {
              setFrase(t);
              if (ultimo) setUltimo(undefined);
            }}
            placeholder="Me conta o que tu não quer esquecer…"
            placeholderTextColor={cores.texto2}
            onSubmitEditing={enviar}
            returnKeyType="send"
            multiline={false}
          />
          <Pressable
            onPress={enviar}
            style={({ pressed }) => [styles.botao, { opacity: frase.trim() ? (pressed ? 0.7 : 1) : 0.4 }]}
            accessibilityLabel="Guardar"
            disabled={!frase.trim()}
          >
            <Text style={styles.botaoTexto}>Guardar</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { alignItems: 'center', paddingHorizontal: 24, paddingTop: 16, paddingBottom: 24 },
  contador: { color: cores.texto2, fontSize: 14, marginBottom: 20 },
  balao: {
    backgroundColor: cores.cartao,
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 18,
    maxWidth: 320,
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
    marginBottom: 4,
  },
  fala: { fontSize: 18, color: cores.texto, textAlign: 'center', lineHeight: 25 },
  entendido: {
    marginTop: 12,
    alignSelf: 'stretch',
    backgroundColor: cores.cartao,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: cores.borda,
    gap: 6,
  },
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
});
