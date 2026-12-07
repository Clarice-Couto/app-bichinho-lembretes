import type { Aviso } from './planejar';

// No navegador não há notificações agendadas: o app funciona, mas sem avisos.
export async function configurarNotificacoes() {}
export async function pedirPermissao(): Promise<boolean> {
  return false;
}
export async function temPermissao(): Promise<boolean> {
  return false;
}
export async function agendar(_avisos: Aviso[]): Promise<string[]> {
  return [];
}
export async function cancelar(_ids: string[]): Promise<void> {}
export async function avisoDeTeste(_titulo: string, _corpo: string): Promise<void> {}
