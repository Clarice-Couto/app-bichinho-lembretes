import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { entender, type Entendimento } from '../cerebro/entender';
import type { Humor } from '../personalidade/falas';

export interface Guardado extends Entendimento {
  id: string;
  criadoEm: Date;
  resolvidoEm?: Date;
}

interface EstadoGuardados {
  itens: Guardado[];
  pendentes: Guardado[];
  humor: Humor;
  /** relógio do app, atualizado a cada 30 segundos */
  agora: number;
  guardar: (frase: string) => Guardado | undefined;
  resolver: (id: string) => void;
  desfazer: (id: string) => void;
}

const Contexto = createContext<EstadoGuardados | null>(null);

// Semana 1: tudo em memória. Na semana 2 isso vai para o banco do celular (expo-sqlite).
export function GuardadosProvider({ children }: { children: ReactNode }) {
  const [itens, setItens] = useState<Guardado[]>([]);
  const [ultimaVitoria, setUltimaVitoria] = useState<number>(0);
  const [agora, setAgora] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setAgora(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  const guardar = useCallback((frase: string) => {
    if (!frase.trim()) return undefined;
    const agora = new Date();
    const novo: Guardado = {
      ...entender(frase, agora),
      id: `${agora.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
      criadoEm: agora,
    };
    setItens((atual) => [novo, ...atual]);
    return novo;
  }, []);

  const resolver = useCallback((id: string) => {
    setItens((atual) => atual.map((i) => (i.id === id ? { ...i, resolvidoEm: new Date() } : i)));
    const t = Date.now();
    setUltimaVitoria(t);
    setAgora(t);
  }, []);

  const desfazer = useCallback((id: string) => {
    setItens((atual) => atual.map((i) => (i.id === id ? { ...i, resolvidoEm: undefined } : i)));
  }, []);

  const pendentes = useMemo(() => itens.filter((i) => !i.resolvidoEm), [itens]);

  const humor: Humor = useMemo(() => {
    if (pendentes.some((i) => i.quando && i.quando.getTime() < agora)) return 'dramatico';
    if (agora - ultimaVitoria < 60_000) return 'feliz';
    if (pendentes.length >= 5) return 'emburrado';
    return 'neutro';
  }, [pendentes, ultimaVitoria, agora]);

  const valor = useMemo(
    () => ({ itens, pendentes, humor, agora, guardar, resolver, desfazer }),
    [itens, pendentes, humor, agora, guardar, resolver, desfazer],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useGuardados(): EstadoGuardados {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error('useGuardados precisa estar dentro de <GuardadosProvider>');
  return ctx;
}
