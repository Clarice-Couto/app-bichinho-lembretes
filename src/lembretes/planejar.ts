import { avisoIdeias, avisoNaHora, avisoResumo, avisoVespera } from '../personalidade/falas';
import type { Ajustes, Guardado } from '../modelo';

/**
 * Decide QUANDO e O QUE o Mandacaru vai avisar. Função pura (sem celular envolvido),
 * por isso dá para testar tudo com testes automáticos.
 */

export interface Aviso {
  quando: Date;
  titulo: string;
  corpo: string;
}

const HORA_VESPERA = 19;

export function avisosDoItem(item: Guardado, ajustes: Pick<Ajustes, 'nome'>, agora: Date): Aviso[] {
  if (item.resolvidoEm || !item.quando || item.tipo === 'ideia') return [];
  const avisos: Aviso[] = [];
  if (item.quando > agora) {
    avisos.push({ quando: item.quando, ...avisoNaHora(item, ajustes.nome) });
  }
  // véspera: só para cobranças que eu devo, e se ainda faltar bastante
  if (item.tipo === 'cobranca' && item.direcao !== 'me_devem') {
    const vespera = new Date(item.quando);
    vespera.setDate(vespera.getDate() - 1);
    vespera.setHours(HORA_VESPERA, 0, 0, 0);
    if (vespera > agora && item.quando.getTime() - vespera.getTime() > 6 * 3_600_000) {
      avisos.push({ quando: vespera, ...avisoVespera(item) });
    }
  }
  return avisos;
}

export function avisosDeRotina(itens: Guardado[], ajustes: Ajustes, agora: Date): Aviso[] {
  const avisos: Aviso[] = [];
  const pendentes = itens.filter((i) => !i.resolvidoEm);

  const naoIdeias = pendentes.filter((i) => i.tipo !== 'ideia').length;
  if (ajustes.resumoLigado && naoIdeias > 0) {
    const resumo = new Date(agora);
    resumo.setHours(ajustes.horaResumo, 0, 0, 0);
    if (resumo <= agora) resumo.setDate(resumo.getDate() + 1);
    avisos.push({ quando: resumo, ...avisoResumo(naoIdeias, ajustes.nome) });
  }

  const ideias = pendentes.filter((i) => i.tipo === 'ideia').length;
  if (ajustes.ideiasDomingo && ideias > 0) {
    const domingo = new Date(agora);
    domingo.setHours(10, 0, 0, 0);
    domingo.setDate(domingo.getDate() + ((7 - domingo.getDay()) % 7));
    if (domingo <= agora) domingo.setDate(domingo.getDate() + 7);
    avisos.push({ quando: domingo, ...avisoIdeias(ideias) });
  }
  return avisos;
}
