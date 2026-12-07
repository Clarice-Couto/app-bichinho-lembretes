import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { cores } from '../../tema';

function Icone({ emoji, focado }: { emoji: string; focado: boolean }) {
  return <Text style={{ fontSize: 22, opacity: focado ? 1 : 0.45 }}>{emoji}</Text>;
}

export default function Abas() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: cores.verdeEscuro,
        tabBarInactiveTintColor: cores.texto2,
        tabBarStyle: { backgroundColor: cores.fundo, borderTopColor: cores.borda },
        tabBarLabelStyle: { fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Casa', tabBarIcon: ({ focused }) => <Icone emoji="🌵" focado={focused} /> }} />
      <Tabs.Screen
        name="guardados"
        options={{ title: 'Guardados', tabBarIcon: ({ focused }) => <Icone emoji="📦" focado={focused} /> }}
      />
      <Tabs.Screen name="pessoas" options={{ title: 'Pessoas', tabBarIcon: ({ focused }) => <Icone emoji="👥" focado={focused} /> }} />
      <Tabs.Screen name="ajustes" options={{ title: 'Ajustes', tabBarIcon: ({ focused }) => <Icone emoji="⚙️" focado={focused} /> }} />
    </Tabs>
  );
}
