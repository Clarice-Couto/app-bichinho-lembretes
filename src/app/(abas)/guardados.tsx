import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Tipo } from '../../cerebro/entender';
import { Icone } from '../../componentes/Icone';
import { ItemLinha } from '../../componentes/ItemLinha';
import { Cabecalho, Chip, Grupo, Rotulo } from '../../componentes/ui';
import { useGuardados } from '../../estado/guardados';
import { corTipo, cores, fontes, texto } from '../../tema';

const ORDEM: Tipo[] = ['cobranca', 'tarefa', 'compra', 'ideia'];
const PLURAL: Record<Tipo, string> = { cobranca: 'Cobranças', tarefa: 'Tarefas', compra: 'Compras', ideia: 'Ideias' };

export default function Guardados() {
  const { itens, pendentes } = useGuardados();
  const [filtro, setFiltro] = useState<Tipo | 'todos'>('todos');
  const [verResolvidos, setVerResolvidos] = useState(false);

  const visiveis = filtro === 'todos' ? pendentes : pendentes.filter((i) => i.tipo === filtro);
  const resolvidos = itens
    .filter((i) => i.resolvidoEm && (filtro === 'todos' || i.tipo === filtro))
    .sort((a, b) => b.resolvidoEm!.getTime() - a.resolvidoEm!.getTime());

  const secoes = ORDEM.map((tipo) => ({
    tipo,
    itens: visiveis
      .filter((i) => i.tipo === tipo)
      .sort((a, b) => (a.quando?.getTime() ?? Infinity) - (b.quando?.getTime() ?? Infinity)),
  })).filter((s) => s.itens.length > 0);

  return (
    <SafeAreaView style={styles.tela} edges={['top']}>
      <Cabecalho titulo="Guardados" />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0, flexShrink: 0 }}
        contentContainerStyle={styles.filtros}
      >
        <Chip rotulo="Tudo" contagem={pendentes.length} ativo={filtro === 'todos'} onPress={() => setFiltro('todos')} />
        {ORDEM.map((t) => (
          <Chip
            key={t}
            rotulo={PLURAL[t]}
            contagem={pendentes.filter((i) => i.tipo === t).length}
            ativo={filtro === t}
            cor={corTipo[t]}
            onPress={() => setFiltro(t)}
          />
        ))}
      </ScrollView>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}>
        {secoes.length === 0 && (
          <Text style={styles.vazio}>
            {pendentes.length === 0 ? 'Nada pendente. Que paz!' : 'Nada aqui nesse filtro.'}
          </Text>
        )}
        {secoes.map((s) => (
          <View key={s.tipo}>
            <Rotulo estilo={{ marginTop: 16 }}>{PLURAL[s.tipo]}</Rotulo>
            <Grupo>
              {s.itens.map((i) => (
                <ItemLinha key={i.id} item={i} />
              ))}
            </Grupo>
          </View>
        ))}
        {resolvidos.length > 0 && (
          <Pressable onPress={() => setVerResolvidos((v) => !v)} style={styles.resolvidos}>
            <Icone nome="chevron" tamanho={16} cor={cores.texto2} girar={verResolvidos ? 90 : 0} />
            <Text style={texto.secao}>Resolvidos · {resolvidos.length}</Text>
          </Pressable>
        )}
        {verResolvidos && (
          <Grupo>
            {resolvidos.map((i) => (
              <ItemLinha key={i.id} item={i} />
            ))}
          </Grupo>
        )}
        <Text style={styles.ajuda}>Toque no círculo para resolver e no item para corrigir.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  filtros: { gap: 8, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 4, alignItems: 'center' },
  vazio: { ...texto.apoio, fontSize: 15, padding: 32, textAlign: 'center' },
  resolvidos: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 24, marginBottom: 8, paddingHorizontal: 4 },
  ajuda: { fontSize: 12, color: cores.texto3, textAlign: 'center', marginTop: 24, fontFamily: fontes.regular },
});
