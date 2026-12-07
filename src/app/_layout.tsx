import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { GuardadosProvider } from '../estado/guardados';
import { cores } from '../tema';

function Icone({ emoji, focado }: { emoji: string; focado: boolean }) {
  return <Text style={{ fontSize: 22, opacity: focado ? 1 : 0.5 }}>{emoji}</Text>;
}

export default function Layout() {
  return (
    <GuardadosProvider>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: cores.verdeEscuro,
          tabBarInactiveTintColor: cores.texto2,
          tabBarStyle: { backgroundColor: cores.fundo, borderTopColor: cores.borda },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{ title: 'Casa', tabBarIcon: ({ focused }) => <Icone emoji="🌵" focado={focused} /> }}
        />
        <Tabs.Screen
          name="guardados"
          options={{ title: 'Guardados', tabBarIcon: ({ focused }) => <Icone emoji="📦" focado={focused} /> }}
        />
      </Tabs>
    </GuardadosProvider>
  );
}
