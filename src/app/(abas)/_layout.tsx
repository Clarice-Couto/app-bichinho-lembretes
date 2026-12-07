import { Tabs } from 'expo-router';
import { Platform, StyleSheet } from 'react-native';
import { Icone, type NomeIcone } from '../../componentes/Icone';
import { cores, fontes } from '../../tema';

function icone(nome: NomeIcone) {
  function IconeDaAba({ color }: { color: unknown }) {
    return <Icone nome={nome} tamanho={23} cor={typeof color === 'string' ? color : cores.texto3} />;
  }
  return IconeDaAba;
}

export default function Abas() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: cores.verdeEscuro,
        tabBarInactiveTintColor: cores.texto3,
        tabBarStyle: {
          backgroundColor: cores.cartao,
          borderTopColor: cores.borda,
          borderTopWidth: StyleSheet.hairlineWidth,
          ...(Platform.OS === 'web' ? { height: 64, paddingBottom: 8 } : null),
        },
        tabBarLabelStyle: { fontFamily: fontes.medio, fontSize: 11, lineHeight: 14 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Início', tabBarIcon: icone('casa') }} />
      <Tabs.Screen name="guardados" options={{ title: 'Guardados', tabBarIcon: icone('caixa') }} />
      <Tabs.Screen name="pessoas" options={{ title: 'Pessoas', tabBarIcon: icone('pessoas') }} />
      <Tabs.Screen name="ajustes" options={{ title: 'Ajustes', tabBarIcon: icone('ajustes') }} />
    </Tabs>
  );
}
