import { AJUSTES_PADRAO, deSalvo, paraSalvar, type Ajustes, type Guardado, type GuardadoSalvo } from '../modelo';

/**
 * Na versão de navegador (usada para testes e demonstração), os dados ficam no localStorage.
 * No celular, o app usa SQLite (index.ts).
 */

const CHAVE_ITENS = 'mandacaru:guardados';
const CHAVE_AJUSTES = 'mandacaru:ajustes';

function ler<T>(chave: string, padrao: T): T {
  try {
    const bruto = globalThis.localStorage?.getItem(chave);
    return bruto ? (JSON.parse(bruto) as T) : padrao;
  } catch {
    return padrao;
  }
}

function escrever(chave: string, valor: unknown) {
  globalThis.localStorage?.setItem(chave, JSON.stringify(valor));
}

export async function carregarGuardados(): Promise<Guardado[]> {
  return ler<GuardadoSalvo[]>(CHAVE_ITENS, [])
    .map(deSalvo)
    .sort((a, b) => b.criadoEm.getTime() - a.criadoEm.getTime());
}

export async function salvarGuardado(g: Guardado): Promise<void> {
  const itens = ler<GuardadoSalvo[]>(CHAVE_ITENS, []).filter((i) => i.id !== g.id);
  escrever(CHAVE_ITENS, [paraSalvar(g), ...itens]);
}

export async function apagarGuardado(id: string): Promise<void> {
  escrever(CHAVE_ITENS, ler<GuardadoSalvo[]>(CHAVE_ITENS, []).filter((i) => i.id !== id));
}

export async function carregarAjustes(): Promise<Ajustes> {
  return { ...AJUSTES_PADRAO, ...ler<Partial<Ajustes>>(CHAVE_AJUSTES, {}) };
}

export async function salvarAjustes(a: Ajustes): Promise<void> {
  escrever(CHAVE_AJUSTES, a);
}

export async function apagarTudo(): Promise<void> {
  escrever(CHAVE_ITENS, []);
}
