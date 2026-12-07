import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import * as armazenamento from '../armazenamento';
import { entender } from '../cerebro/entender';
import * as notificacoes from '../lembretes/notificacoes';
import { avisosDeRotina, avisosDoItem } from '../lembretes/planejar';
import { AJUSTES_PADRAO, type Ajustes, type Guardado } from '../modelo';
import type { Humor } from '../personalidade/falas';

export type { Guardado } from '../modelo';

interface EstadoGuardados {
  carregado: boolean;
  itens: Guardado[];
  pendentes: Guardado[];
  humor: Humor;
  ajustes: Ajustes;
  /** relógio do app, atualizado a cada 30 segundos */
  agora: number;
  guardar: (frase: string) => Guardado | undefined;
  editar: (id: string, mudancas: Partial<Guardado>) => void;
  resolver: (id: string) => void;
  desfazer: (id: string) => void;
  apagar: (id: string) => void;
  apagarTudo: () => void;
  mudarAjustes: (mudancas: Partial<Ajustes>) => void;
}

const Contexto = createContext<EstadoGuardados | null>(null);

function novoId(agora: Date) {
  return `${agora.getTime()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function GuardadosProvider({ children }: { children: ReactNode }) {
  const [carregado, setCarregado] = useState(false);
  const [itens, setItens] = useState<Guardado[]>([]);
  const [ajustes, setAjustes] = useState<Ajustes>(AJUSTES_PADRAO);
  const [ultimaVitoria, setUltimaVitoria] = useState(0);
  const [agora, setAgora] = useState(() => Date.now());

  // espelhos para usar dentro de funções assíncronas sem pegar valor velho
  const itensRef = useRef<Guardado[]>([]);
  const ajustesRef = useRef<Ajustes>(AJUSTES_PADRAO);

  // relógio
  useEffect(() => {
    const id = setInterval(() => setAgora(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  // carregar do celular
  useEffect(() => {
    let vivo = true;
    (async () => {
      const [salvos, aj] = await Promise.all([armazenamento.carregarGuardados(), armazenamento.carregarAjustes()]);
      if (!vivo) return;
      itensRef.current = salvos;
      ajustesRef.current = aj;
      setItens(salvos);
      setAjustes(aj);
      setCarregado(true);
      if (aj.notificacoesLigadas) notificacoes.configurarNotificacoes();
    })();
    return () => {
      vivo = false;
    };
  }, []);

  /** troca a lista inteira, mantendo o espelho em dia */
  const trocarItens = useCallback((novos: Guardado[]) => {
    itensRef.current = novos;
    setItens(novos);
  }, []);

  /** salva o item e (re)agenda os avisos dele */
  const persistir = useCallback(
    async (item: Guardado) => {
      await notificacoes.cancelar(item.notificacoes);
      const ids = ajustesRef.current.notificacoesLigadas
        ? await notificacoes.agendar(avisosDoItem(item, ajustesRef.current, new Date()))
        : [];
      // o item pode ter mudado ou sumido enquanto agendava
      const atual = itensRef.current.find((i) => i.id === item.id);
      if (!atual) {
        await notificacoes.cancelar(ids);
        return;
      }
      const final = { ...atual, notificacoes: ids };
      trocarItens(itensRef.current.map((i) => (i.id === final.id ? final : i)));
      await armazenamento.salvarGuardado(final);
    },
    [trocarItens],
  );

  const atualizar = useCallback(
    (id: string, mudar: (i: Guardado) => Guardado) => {
      const antigo = itensRef.current.find((i) => i.id === id);
      if (!antigo) return;
      const novo = mudar(antigo);
      trocarItens(itensRef.current.map((i) => (i.id === id ? novo : i)));
      persistir(novo);
    },
    [persistir, trocarItens],
  );

  const guardar = useCallback(
    (frase: string) => {
      if (!frase.trim()) return undefined;
      const quando = new Date();
      const novo: Guardado = { ...entender(frase, quando), id: novoId(quando), criadoEm: quando, notificacoes: [] };
      trocarItens([novo, ...itensRef.current]);
      persistir(novo);
      return novo;
    },
    [persistir, trocarItens],
  );

  const editar = useCallback(
    (id: string, mudancas: Partial<Guardado>) => atualizar(id, (i) => ({ ...i, ...mudancas })),
    [atualizar],
  );

  const resolver = useCallback(
    (id: string) => {
      atualizar(id, (i) => ({ ...i, resolvidoEm: new Date() }));
      const t = Date.now();
      setUltimaVitoria(t);
      setAgora(t);
    },
    [atualizar],
  );

  const desfazer = useCallback((id: string) => atualizar(id, (i) => ({ ...i, resolvidoEm: undefined })), [atualizar]);

  const apagar = useCallback(
    (id: string) => {
      const item = itensRef.current.find((i) => i.id === id);
      trocarItens(itensRef.current.filter((i) => i.id !== id));
      if (item) notificacoes.cancelar(item.notificacoes);
      armazenamento.apagarGuardado(id);
    },
    [trocarItens],
  );

  const apagarTudo = useCallback(() => {
    itensRef.current.forEach((i) => notificacoes.cancelar(i.notificacoes));
    trocarItens([]);
    armazenamento.apagarTudo();
  }, [trocarItens]);

  const mudarAjustes = useCallback(
    (mudancas: Partial<Ajustes>) => {
      const antes = ajustesRef.current;
      const novo = { ...antes, ...mudancas };
      ajustesRef.current = novo;
      setAjustes(novo);
      armazenamento.salvarAjustes(novo);
      // ligou ou desligou os avisos (ou mudou o nome usado neles): reagenda todos os itens
      const mudouAvisos =
        (mudancas.notificacoesLigadas !== undefined && mudancas.notificacoesLigadas !== antes.notificacoesLigadas) ||
        (mudancas.nome !== undefined && mudancas.nome !== antes.nome);
      if (mudouAvisos) itensRef.current.forEach((i) => persistir(i));
    },
    [persistir],
  );

  // avisos de rotina (resumo do dia e ideias no domingo): refeitos sempre que algo muda
  const { notificacoesLigadas, horaResumo, resumoLigado, ideiasDomingo, nome } = ajustes;
  useEffect(() => {
    if (!carregado) return;
    let cancelado = false;
    const timer = setTimeout(async () => {
      const aj = ajustesRef.current;
      await notificacoes.cancelar(aj.notificacoesRotina);
      const ids = aj.notificacoesLigadas
        ? await notificacoes.agendar(avisosDeRotina(itensRef.current, aj, new Date()))
        : [];
      if (cancelado) {
        await notificacoes.cancelar(ids);
        return;
      }
      ajustesRef.current = { ...ajustesRef.current, notificacoesRotina: ids };
      armazenamento.salvarAjustes(ajustesRef.current);
    }, 800);
    return () => {
      cancelado = true;
      clearTimeout(timer);
    };
  }, [carregado, itens, notificacoesLigadas, horaResumo, resumoLigado, ideiasDomingo, nome]);

  const pendentes = useMemo(() => itens.filter((i) => !i.resolvidoEm), [itens]);

  const humor: Humor = useMemo(() => {
    if (pendentes.some((i) => i.quando && i.tipo !== 'ideia' && i.quando.getTime() < agora)) return 'dramatico';
    if (agora - ultimaVitoria < 60_000) return 'feliz';
    if (pendentes.filter((i) => i.tipo !== 'ideia').length >= 5) return 'emburrado';
    return 'neutro';
  }, [pendentes, ultimaVitoria, agora]);

  const valor = useMemo(
    () => ({
      carregado,
      itens,
      pendentes,
      humor,
      ajustes,
      agora,
      guardar,
      editar,
      resolver,
      desfazer,
      apagar,
      apagarTudo,
      mudarAjustes,
    }),
    [carregado, itens, pendentes, humor, ajustes, agora, guardar, editar, resolver, desfazer, apagar, apagarTudo, mudarAjustes],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useGuardados(): EstadoGuardados {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error('useGuardados precisa estar dentro de <GuardadosProvider>');
  return ctx;
}
