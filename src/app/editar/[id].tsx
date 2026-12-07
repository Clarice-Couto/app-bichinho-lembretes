import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { descreverQuando, entender, type Direcao, type Tipo } from '../../cerebro/entender';
import { Icone } from '../../componentes/Icone';
import { Botao, Chip, Rotulo, estiloCampo } from '../../componentes/ui';
import { useGuardados, type Guardado } from '../../estado/guardados';
import { rotuloTipo } from '../../personalidade/falas';
import { corTipo, cores, fontes, texto } from '../../tema';

const TIPOS: Tipo[] = ['tarefa', 'cobranca', 'compra', 'ideia'];

function atalhosDeData(agora: Date): { rotulo: string; quando: Date }[] {
  const em = (dias: number, hora: number) => {
    const d = new Date(agora);
    d.setDate(d.getDate() + dias);
    d.setHours(hora, 0, 0, 0);
    return d;
  };
  const daquiUmaHora = new Date(agora.getTime() + 3_600_000);
  daquiUmaHora.setSeconds(0, 0);
  const segunda = em(((1 - agora.getDay() + 7) % 7) || 7, 9);
  const lista = [
    { rotulo: 'Daqui 1h', quando: daquiUmaHora },
    { rotulo: 'Hoje 19h', quando: em(0, 19) },
    { rotulo: 'Amanhã 9h', quando: em(1, 9) },
    { rotulo: 'Segunda 9h', quando: segunda },
  ];
  return lista.filter((a) => a.quando > agora);
}

function Formulario({ item }: { item: Guardado }) {
  const { editar, apagar, agora } = useGuardados();
  const [titulo, setTitulo] = useState(item.titulo);
  const [tipo, setTipo] = useState<Tipo>(item.tipo);
  const [pessoa, setPessoa] = useState(item.pessoa ?? '');
  const [direcao, setDirecao] = useState<Direcao>(item.direcao ?? 'eu_devo');
  const [quando, setQuando] = useState<Date | undefined>(item.quando);
  const [temHora, setTemHora] = useState(item.temHora);
  const [textoData, setTextoData] = useState('');
  const [erroData, setErroData] = useState('');
  const [confirmarApagar, setConfirmarApagar] = useState(false);
  const [base] = useState(() => new Date(agora));

  function entenderData(texto: string) {
    setTextoData(texto);
    if (!texto.trim()) {
      setErroData('');
      return;
    }
    const e = entender(texto, new Date());
    if (e.quando) {
      setQuando(e.quando);
      setTemHora(e.temHora);
      setErroData('');
    } else {
      setErroData('Não entendi a data. Tenta “sexta às 15h” ou “dia 20”.');
    }
  }

  function salvar() {
    editar(item.id, {
      titulo: titulo.trim() || item.titulo,
      tipo,
      pessoa: tipo === 'cobranca' || pessoa.trim() ? pessoa.trim() || undefined : undefined,
      direcao: tipo === 'cobranca' ? direcao : undefined,
      quando,
      temHora: quando ? temHora : false,
    });
    router.back();
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
        <Text style={styles.cabecalho}>Corrigir</Text>
        <Text style={styles.original}>Tu disse: “{item.original}”</Text>

        <Rotulo>O que é</Rotulo>
        <TextInput style={styles.campo} value={titulo} onChangeText={setTitulo} multiline />

        <Rotulo>Tipo</Rotulo>
        <View style={styles.chips}>
          {TIPOS.map((t) => (
            <Chip key={t} rotulo={rotuloTipo(t)} ativo={tipo === t} cor={corTipo[t]} onPress={() => setTipo(t)} />
          ))}
        </View>

        {(tipo === 'cobranca' || !!pessoa) && (
          <>
            <Rotulo>Pessoa</Rotulo>
            <TextInput
              style={styles.campo}
              value={pessoa}
              onChangeText={setPessoa}
              placeholder="Ex.: Maria"
              placeholderTextColor={cores.texto2}
            />
            {tipo === 'cobranca' && (
              <View style={[styles.chips, { marginTop: 10 }]}>
                <Chip rotulo="Eu devo pra ela" ativo={direcao === 'eu_devo'} onPress={() => setDirecao('eu_devo')} />
                <Chip rotulo="Ela me deve" ativo={direcao === 'me_devem'} onPress={() => setDirecao('me_devem')} />
              </View>
            )}
          </>
        )}

        <Rotulo>Quando</Rotulo>
        <View style={styles.quando}>
          <Icone nome="relogio" tamanho={18} cor={quando ? cores.verdeEscuro : cores.texto3} />
          <Text style={styles.quandoTexto}>{quando ? descreverQuando(quando, temHora, new Date(agora)) : 'Sem data'}</Text>
        </View>
        <View style={styles.chips}>
          <Chip
            rotulo="Sem data"
            ativo={!quando}
            onPress={() => {
              setQuando(undefined);
              setTextoData('');
            }}
          />
          {atalhosDeData(base).map((a) => (
            <Chip
              key={a.rotulo}
              rotulo={a.rotulo}
              ativo={!!quando && quando.getTime() === a.quando.getTime()}
              onPress={() => {
                setQuando(a.quando);
                setTemHora(true);
                setTextoData('');
              }}
            />
          ))}
        </View>
        <TextInput
          style={[styles.campo, { marginTop: 10 }]}
          value={textoData}
          onChangeText={entenderData}
          placeholder="Ou escreve: “sexta às 15h”, “dia 20”…"
          placeholderTextColor={cores.texto2}
        />
        {!!erroData && <Text style={styles.erro}>{erroData}</Text>}

        <View style={{ gap: 10, marginTop: 32 }}>
          <Botao rotulo="Salvar" onPress={salvar} />
          <Botao rotulo="Cancelar" tipo="secundario" onPress={() => router.back()} />
          <Botao
            rotulo={confirmarApagar ? 'Toque de novo para apagar' : 'Apagar item'}
            tipo={confirmarApagar ? 'perigo' : 'texto'}
            estilo={!confirmarApagar && { alignSelf: 'center' }}
            onPress={() => {
              if (confirmarApagar) {
                apagar(item.id);
                router.back();
              } else setConfirmarApagar(true);
            }}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default function Editar() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { itens, carregado } = useGuardados();
  const item = itens.find((i) => i.id === id);
  return (
    <SafeAreaView style={styles.tela}>
      {item ? (
        <Formulario key={item.id} item={item} />
      ) : (
        <View style={{ padding: 24, gap: 16 }}>
          <Text style={styles.original}>{carregado ? 'Esse item não existe mais.' : 'Carregando…'}</Text>
          <Botao rotulo="Voltar" tipo="secundario" onPress={() => router.back()} />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: 20, paddingBottom: 40 },
  cabecalho: { ...texto.titulo },
  original: { ...texto.apoio, marginTop: 4, fontFamily: fontes.regular },
  campo: { ...estiloCampo },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quando: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12, paddingHorizontal: 4 },
  quandoTexto: { fontSize: 16, color: cores.texto, fontFamily: fontes.semi },
  erro: { ...texto.apoio, color: cores.perigo, marginTop: 6 },
});
