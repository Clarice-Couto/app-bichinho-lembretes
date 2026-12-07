import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, useFonts } from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GuardadosProvider } from '../estado/guardados';
import { cores } from '../tema';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function Raiz() {
  const [fontesProntas, erro] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });
  const pronto = fontesProntas || !!erro;

  useEffect(() => {
    if (pronto) SplashScreen.hideAsync().catch(() => {});
  }, [pronto]);

  if (!pronto) return null;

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
