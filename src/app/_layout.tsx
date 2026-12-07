import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GuardadosProvider } from '../estado/guardados';
import { cores } from '../tema';

export default function Raiz() {
  return (
    <GuardadosProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: cores.fundo } }}>
        <Stack.Screen name="(abas)" />
        <Stack.Screen name="editar/[id]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="boas-vindas" options={{ gestureEnabled: false }} />
      </Stack>
    </GuardadosProvider>
  );
}
