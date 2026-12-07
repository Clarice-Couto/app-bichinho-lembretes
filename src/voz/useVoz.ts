import { useCallback, useEffect, useState } from 'react';

/**
 * Reconhecimento de voz do próprio celular (sem internet quando o aparelho suporta).
 *
 * O módulo de voz precisa de um "development build" do app. No Expo Go ele não existe,
 * então o app continua funcionando e a pessoa usa o microfone do teclado.
 */

type ModuloVoz = typeof import('expo-speech-recognition').ExpoSpeechRecognitionModule;

let modulo: ModuloVoz | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  modulo = require('expo-speech-recognition').ExpoSpeechRecognitionModule as ModuloVoz;
} catch {
  modulo = null;
}

export const vozDisponivel = modulo !== null;

export function useVoz(aoTerminar: (texto: string) => void) {
  const [ouvindo, setOuvindo] = useState(false);
  const [parcial, setParcial] = useState('');
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!modulo) return;
    const subs = [
      modulo.addListener('start', () => {
        setOuvindo(true);
        setParcial('');
        setErro(null);
      }),
      modulo.addListener('end', () => setOuvindo(false)),
      modulo.addListener('result', (ev) => {
        const texto = ev.results[0]?.transcript ?? '';
        setParcial(texto);
        if (ev.isFinal && texto.trim()) {
          setParcial('');
          aoTerminar(texto);
        }
      }),
      modulo.addListener('error', (ev) => {
        setOuvindo(false);
        if (ev.error !== 'aborted' && ev.error !== 'no-speech') setErro(ev.message || ev.error);
      }),
    ];
    return () => subs.forEach((s) => s.remove());
  }, [aoTerminar]);

  const ouvir = useCallback(async () => {
    if (!modulo) return false;
    const perm = await modulo.requestPermissionsAsync();
    if (!perm.granted) {
      setErro('Sem permissão do microfone');
      return false;
    }
    modulo.start({ lang: 'pt-BR', interimResults: true, continuous: false, addsPunctuation: true });
    return true;
  }, []);

  const parar = useCallback(() => modulo?.stop(), []);

  return { disponivel: vozDisponivel, ouvindo, parcial, erro, ouvir, parar };
}
