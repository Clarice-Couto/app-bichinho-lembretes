import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { Aviso } from './planejar';

const CANAL = 'mandacaru';

let configurado = false;

export async function configurarNotificacoes() {
  if (configurado) return;
  configurado = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CANAL, {
      name: 'Lembretes do Mandacaru',
      // eslint-disable-next-line import/namespace -- exportado via `export *`, o lint não enxerga
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
}

export async function pedirPermissao(): Promise<boolean> {
  await configurarNotificacoes();
  const atual = await Notifications.getPermissionsAsync();
  if (atual.granted) return true;
  const pedido = await Notifications.requestPermissionsAsync();
  return pedido.granted;
}

export async function temPermissao(): Promise<boolean> {
  const atual = await Notifications.getPermissionsAsync();
  return atual.granted;
}

export async function agendar(avisos: Aviso[]): Promise<string[]> {
  await configurarNotificacoes();
  const ids: string[] = [];
  for (const a of avisos) {
    try {
      ids.push(
        await Notifications.scheduleNotificationAsync({
          content: { title: a.titulo, body: a.corpo, sound: true },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: a.quando, channelId: CANAL },
        }),
      );
    } catch (e) {
      console.warn('Não consegui agendar o aviso', e);
    }
  }
  return ids;
}

export async function cancelar(ids: string[]): Promise<void> {
  await Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id).catch(() => undefined)));
}

/** usado em Ajustes > "Testar aviso" */
export async function avisoDeTeste(titulo: string, corpo: string): Promise<void> {
  await configurarNotificacoes();
  await Notifications.scheduleNotificationAsync({
    content: { title: titulo, body: corpo, sound: true },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, channelId: CANAL },
  });
}
