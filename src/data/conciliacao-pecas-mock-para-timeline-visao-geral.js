/**
 * Peças mock da PoC Conciliação na Visão Geral.
 * Nesta jornada (Câmara Conciliar), a inicial judicial não é elaborada nesta pasta —
 * lista vazia de propósito.
 */
export const PECAS_MOCK_CONCILIACAO_PARA_TIMELINE_VISAO_GERAL = [];

/** Label do botão da peça na timeline (mesmo padrão do atendimento, em maiúsculas). */
export function labelBotaoPecaTimeline(tipoPeca) {
  const tipo = (tipoPeca || 'PEÇA').toString().trim().toUpperCase();
  return `PEÇA - ${tipo}`;
}
