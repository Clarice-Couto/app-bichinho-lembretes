import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { descreverQuando } from '../cerebro/entender';
import { useGuardados, type Guardado } from '../estado/guardados';
import { corTipo, cores, fontes } from '../tema';
import { Icone } from './Icone';

/** Uma linha de item: toque no círculo para resolver, toque no texto para corrigir */
export function ItemLinha({ item, extra }: { item: Guardado; extra?: ReactNode }) {
  const { resolver, desfazer, agora } = useGuardados();
  const feito = !!item.resolvidoEm;
  const atrasado = !feito && item.tipo !== 'ideia' && !!item.quando && item.quando.getTime() < agora;
  const corMeta = atrasado ? cores.perigo : cores.texto2;
  return (
    <View>
      <View style={styles.linha}>
        <Pressable
          onPress={() => (feito ? desfazer(item.id) : resolver(item.id))}
          hitSlop={10}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: feito }}
          accessibilityLabel={feito ? 'Marcar como pendente' : 'Marcar como resolvido'}
          style={[styles.check, { borderColor: feito ? cores.verde : corTipo[item.tipo] }, feito && { backgroundColor: cores.verde }]}
        >
          {feito && <Icone nome="check" tamanho={14} cor="#fff" traco={2.5} />}
        </Pressable>
        <Pressable
          onPress={() => router.push(`/editar/${item.id}`)}
          style={({ pressed }) => [styles.corpo, pressed && { opacity: 0.6 }]}
          accessibilityHint="Abre para corrigir"
        >
          <Text style={[styles.titulo, feito && styles.feito]} numberOfLines={2}>
            {item.titulo}
          </Text>
          {(item.pessoa || item.quando) && (
            <View style={styles.meta}>
              {item.quando && (
                <View style={styles.metaItem}>
                  <Icone nome={atrasado ? 'alerta' : 'relogio'} tamanho={14} cor={corMeta} traco={2} />
                  <Text style={[styles.metaTexto, { color: corMeta }]}>
                    {descreverQuando(item.quando, item.temHora, new Date(agora))}
                  </Text>
                </View>
              )}
              {item.pessoa && (
                <View style={styles.metaItem}>
                  <Icone nome="pessoa" tamanho={14} cor={cores.texto2} traco={2} />
                  <Text style={styles.metaTexto}>
                    {item.pessoa}
                    {item.direcao === 'me_devem' ? ' te deve' : ''}
                  </Text>
                </View>
              )}
            </View>
          )}
        </Pressable>
        <Icone nome="chevron" tamanho={16} cor={cores.texto3} />
      </View>
      {extra}
    </View>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 13, paddingLeft: 16, paddingRight: 12 },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  corpo: { flex: 1, gap: 4 },
  titulo: { fontSize: 16, lineHeight: 21, color: cores.texto, fontFamily: fontes.medio },
  feito: { textDecorationLine: 'line-through', color: cores.texto3 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 2 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaTexto: { fontSize: 13, color: cores.texto2, fontFamily: fontes.regular },
});
