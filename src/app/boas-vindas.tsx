import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mandacaru } from '../componentes/Mandacaru';
import { Icone } from '../componentes/Icone';
import { Botao, estiloCampo } from '../componentes/ui';
import { useGuardados } from '../estado/guardados';
import { pedirPermissao } from '../lembretes/notificacoes';
import { cores, fontes, texto } from '../tema';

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
              {passo === 0 && 'Oxe, tu chegou!\nEu sou o Mandacaru.'}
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
              <View style={styles.privado}>
                <Icone nome="cadeado" tamanho={16} cor={cores.texto2} />
                <Text style={texto.apoio}>Tudo fica só no teu celular.</Text>
              </View>
              <Botao rotulo="Entendi!" onPress={() => setPasso(2)} />
            </View>
          )}

          {passo === 2 && (
            <View style={styles.bloco}>
              <Botao rotulo="Pode me avisar" icone="sino" onPress={() => terminar(true)} />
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
      <View style={styles.exemploLinha}>
        <Icone nome="seta" tamanho={15} cor={cores.verdeEscuro} traco={2} />
        <Text style={styles.exemploVira}>{vira}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { alignItems: 'center', padding: 24, paddingTop: 40 },
  balao: {
    backgroundColor: cores.cartao,
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 20,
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
    marginBottom: 4,
  },
  fala: { fontSize: 18, color: cores.texto, textAlign: 'center', lineHeight: 26, fontFamily: fontes.regular },
  bloco: { alignSelf: 'stretch', gap: 12, marginTop: 24 },
  texto: { ...texto.corpoForte, textAlign: 'center' },
  campo: { ...estiloCampo, fontSize: 17, paddingVertical: 14, textAlign: 'center' },
  exemplo: {
    backgroundColor: cores.cartao,
    borderRadius: 14,
    padding: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: cores.borda,
    gap: 6,
  },
  exemploFrase: { fontSize: 15, color: cores.texto, fontFamily: fontes.regular },
  exemploLinha: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  exemploVira: { fontSize: 14, color: cores.verdeEscuro, fontFamily: fontes.semi },
  privado: { flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center' },
});
