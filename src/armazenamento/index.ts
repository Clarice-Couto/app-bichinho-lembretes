import * as SQLite from 'expo-sqlite';
import { AJUSTES_PADRAO, deSalvo, paraSalvar, type Ajustes, type Guardado, type GuardadoSalvo } from '../modelo';

/**
 * Tudo fica num banco SQLite dentro do próprio celular.
 * Cada item é guardado como JSON: simples, e fácil de evoluir sem migrações complicadas.
 */

let banco: Promise<SQLite.SQLiteDatabase> | null = null;

function abrir() {
  if (!banco) {
    banco = (async () => {
      const db = await SQLite.openDatabaseAsync('mandacaru.db');
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS guardados (id TEXT PRIMARY KEY NOT NULL, dados TEXT NOT NULL, criado_em TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS ajustes (chave TEXT PRIMARY KEY NOT NULL, valor TEXT NOT NULL);
      `);
      return db;
    })();
  }
  return banco;
}

export async function carregarGuardados(): Promise<Guardado[]> {
  const db = await abrir();
  const linhas = await db.getAllAsync<{ dados: string }>('SELECT dados FROM guardados ORDER BY criado_em DESC');
  return linhas.map((l) => deSalvo(JSON.parse(l.dados) as GuardadoSalvo));
}

export async function salvarGuardado(g: Guardado): Promise<void> {
  const db = await abrir();
  await db.runAsync(
    'INSERT OR REPLACE INTO guardados (id, dados, criado_em) VALUES (?, ?, ?)',
    g.id,
    JSON.stringify(paraSalvar(g)),
    g.criadoEm.toISOString(),
  );
}

export async function apagarGuardado(id: string): Promise<void> {
  const db = await abrir();
  await db.runAsync('DELETE FROM guardados WHERE id = ?', id);
}

export async function carregarAjustes(): Promise<Ajustes> {
  const db = await abrir();
  const linha = await db.getFirstAsync<{ valor: string }>("SELECT valor FROM ajustes WHERE chave = 'ajustes'");
  return linha ? { ...AJUSTES_PADRAO, ...(JSON.parse(linha.valor) as Partial<Ajustes>) } : AJUSTES_PADRAO;
}

export async function salvarAjustes(a: Ajustes): Promise<void> {
  const db = await abrir();
  await db.runAsync("INSERT OR REPLACE INTO ajustes (chave, valor) VALUES ('ajustes', ?)", JSON.stringify(a));
}

export async function apagarTudo(): Promise<void> {
  const db = await abrir();
  await db.execAsync('DELETE FROM guardados;');
}
