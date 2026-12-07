import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mandacaru } from '../componentes/Mandacaru';
import { Botao } from '../componentes/ui';
import { useGuardados } from '../estado/guardados';
import { pedirPermissao } from '../lembretes/notificacoes';
import { cores } from '../tema';

export default function BoasVindas() {
  const { mudarAjustes, ajustes } = useGuardados();
  const [passo, setPasso] = useState(0);
  const [nome, setNome] = useState(ajustes.nome);

  async function terminar(ligarAvisos: boolean) {
    const ok = ligarAvisos ? await pedirPermissao() : false;
    mudarAjustes({ nome: nome.trim(), notificacoesLigadas: ok, boasVindasVisto: true });
    router.replace('/');
  }

  return (
    <SafeAreaView style={styles.tela}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
          <View style={styles.balao}>
            <Text style={styles.fala}>
              {passo === 0 && 'Oxe, tu chegou! 🌸\nEu sou o Mandacaru.'}
              {passo === 1 && 'Funciona assim: tu me conta o que não quer esquecer, e eu guardo.'}
              {passo === 2 && `${nome.trim() ? `Prazer, ${nome.trim()}! ` : ''}Posso te avisar na hora certa? Prometo não ser chato. Muito.`}
            </Text>
          </View>
          <View style={styles.pontaBalao} />
          <Mandacaru humor={passo === 2 ? 'neutro' : 'feliz'} tamanho={190} />

          {passo === 0 && (
            <View style={styles.bloco}>
              <Text style={styles.texto}>Como tu quer que eu te chame?</Text>
              <TextInput
                style={styles.campo}
                value={nome}
                onChangeText={setNome}
                placeholder="Teu nome"
                placeholderTextColor={cores.texto2}
                autoFocus={Platform.OS !== 'web'}
                onSubmitEditing={() => setPasso(1)}
                returnKeyType="next"
              />
              <Botao rotulo="Continuar" onPress={() => setPasso(1)} />
            </View>
          )}

          {passo === 1 && (
            <View style={styles.bloco}>
              <Exemplo frase="A Maria me pediu o relatório até sexta" vira="Cobrança da Maria · sexta" />
              <Exemplo frase="Ligar pro dentista amanhã às 15h" vira="Tarefa · amanhã às 15h" />
              <Exemplo frase="Tive uma ideia: um podcast" vira="Ideia · te devolvo no domingo" />
              <Text style={styles.privado}>🔒 Tudo fica só no teu celular.</Text>
              <Botao rotulo="Entendi!" onPress={() => setPasso(2)} />
            </View>
          )}

          {passo === 2 && (
            <View style={styles.bloco}>
              <Botao rotulo="Pode me avisar 🔔" onPress={() => terminar(true)} />
              <Botao rotulo="Agora não" tipo="secundario" onPress={() => terminar(false)} />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Exemplo({ frase, vira }: { frase: string; vira: string }) {
  return (
    <View style={styles.exemplo}>
      <Text style={styles.exemploFrase}>“{frase}”</Text>
      <Text style={styles.exemploVira}>→ {vira}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { alignItems: 'center', padding: 24, paddingTop: 32 },
  balao: {
    backgroundColor: cores.cartao,
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 20,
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
    marginBottom: 4,
  },
  fala: { fontSize: 19, color: cores.texto, textAlign: 'center', lineHeight: 27 },
  bloco: { alignSelf: 'stretch', gap: 12, marginTop: 20 },
  texto: { fontSize: 16, color: cores.texto, fontWeight: '600', textAlign: 'center' },
  campo: {
    backgroundColor: cores.cartao,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 17,
    color: cores.texto,
    borderWidth: 1,
    borderColor: cores.borda,
    textAlign: 'center',
  },
  exemplo: { backgroundColor: cores.cartao, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: cores.borda },
  exemploFrase: { fontSize: 15, color: cores.texto, fontStyle: 'italic' },
  exemploVira: { fontSize: 14, color: cores.verdeEscuro, fontWeight: '700', marginTop: 4 },
  privado: { textAlign: 'center', color: cores.texto2, fontSize: 14 },
});
