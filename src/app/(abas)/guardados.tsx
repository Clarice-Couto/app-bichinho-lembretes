import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Tipo } from '../../cerebro/entender';
import { ItemLinha } from '../../componentes/ItemLinha';
import { Chip } from '../../componentes/ui';
import { useGuardados } from '../../estado/guardados';
import { rotuloTipo } from '../../personalidade/falas';
import { corTipo, cores } from '../../tema';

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
      <Text style={styles.cabecalho}>Guardados</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0, flexShrink: 0 }}
        contentContainerStyle={styles.filtros}
      >
        <Chip rotulo={`Tudo (${pendentes.length})`} ativo={filtro === 'todos'} onPress={() => setFiltro('todos')} />
        {ORDEM.map((t) => (
          <Chip
            key={t}
            rotulo={`${PLURAL[t]} (${pendentes.filter((i) => i.tipo === t).length})`}
            ativo={filtro === t}
            cor={corTipo[t]}
            onPress={() => setFiltro(t)}
          />
        ))}
      </ScrollView>
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 4, gap: 8 }}>
        {secoes.length === 0 && (
          <Text style={styles.vazio}>
            {pendentes.length === 0 ? 'Nada pendente. Que paz! 🌵' : 'Nada aqui nesse filtro.'}
          </Text>
        )}
        {secoes.map((s) => (
          <View key={s.tipo} style={{ gap: 8 }}>
            <Text style={[styles.secao, { color: corTipo[s.tipo] }]}>{rotuloTipo(s.tipo)}</Text>
            {s.itens.map((i) => (
              <ItemLinha key={i.id} item={i} />
            ))}
          </View>
        ))}
        {resolvidos.length > 0 && (
          <Pressable onPress={() => setVerResolvidos((v) => !v)} style={{ marginTop: 16 }}>
            <Text style={styles.resolvidos}>
              {verResolvidos ? '▾' : '▸'} Resolvidos ({resolvidos.length})
            </Text>
          </Pressable>
        )}
        {verResolvidos && resolvidos.map((i) => <ItemLinha key={i.id} item={i} />)}
        <Text style={styles.ajuda}>Toque para marcar como resolvido · ✏️ para corrigir</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  cabecalho: { fontSize: 28, fontWeight: '800', color: cores.texto, paddingHorizontal: 16, paddingTop: 12 },
  filtros: { gap: 8, paddingHorizontal: 16, paddingVertical: 12, alignItems: 'center' },
  vazio: { color: cores.texto2, fontSize: 16, padding: 24, textAlign: 'center', lineHeight: 23 },
  secao: { fontSize: 13, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1, marginTop: 12 },
  resolvidos: { color: cores.texto2, fontWeight: '700', fontSize: 15 },
  ajuda: { color: cores.texto2, fontSize: 12, textAlign: 'center', marginTop: 20 },
});
