import type { Entendimento } from './cerebro/entender';

export interface Guardado extends Entendimento {
  id: string;
  criadoEm: Date;
  resolvidoEm?: Date;
  /** ids das notificações agendadas para este item (para poder cancelar) */
  notificacoes: string[];
}

export interface Ajustes {
  nome: string;
  boasVindasVisto: boolean;
  notificacoesLigadas: boolean;
  /** hora do resumo do fim do dia (0-23) */
  horaResumo: number;
  resumoLigado: boolean;
  ideiasDomingo: boolean;
  /** ids das notificações de rotina (resumo e ideias) */
  notificacoesRotina: string[];
}

export const AJUSTES_PADRAO: Ajustes = {
  nome: '',
  boasVindasVisto: false,
  notificacoesLigadas: false,
  horaResumo: 20,
  resumoLigado: true,
  ideiasDomingo: true,
  notificacoesRotina: [],
};

/** versão do Guardado que vira texto (JSON) para salvar */
export type GuardadoSalvo = Omit<Guardado, 'criadoEm' | 'resolvidoEm' | 'quando'> & {
  criadoEm: string;
  resolvidoEm?: string;
  quando?: string;
};

export function paraSalvar(g: Guardado): GuardadoSalvo {
  return {
    ...g,
    criadoEm: g.criadoEm.toISOString(),
    resolvidoEm: g.resolvidoEm?.toISOString(),
    quando: g.quando?.toISOString(),
  };
}

export function deSalvo(s: GuardadoSalvo): Guardado {
  return {
    ...s,
    notificacoes: s.notificacoes ?? [],
    criadoEm: new Date(s.criadoEm),
    resolvidoEm: s.resolvidoEm ? new Date(s.resolvidoEm) : undefined,
    quando: s.quando ? new Date(s.quando) : undefined,
  };
}
