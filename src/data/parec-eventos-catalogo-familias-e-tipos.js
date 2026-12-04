/**
 * Catálogo da PoC PAREC:
 * - famílias de evento (primeiro nível do menu "Novo evento")
 * - eventos lançáveis do Projeto PAREC (segundo nível), com etiqueta e situação (tooltip "i")
 */

export const FAMILIA_EVENTO_PROJETO_PAREC = 'projeto_parec';

/** Primeiro nível do menu "Novo evento". */
export const FAMILIAS_EVENTO_PROCEDIMENTAL_PAREC = [
  { value: 'procedimento_comum', label: 'Procedimento comum' },
  { value: 'mediacao_conciliacao_familiar', label: 'Mediação/Conciliação familiar' },
  { value: 'superendividamento', label: 'Superendividamento' },
  { value: FAMILIA_EVENTO_PROJETO_PAREC, label: 'Projeto PAREC' },
];

export function labelDaFamiliaEventoParec(familia) {
  return FAMILIAS_EVENTO_PROCEDIMENTAL_PAREC.find((f) => f.value === familia)?.label || '';
}

/** Segundo nível: eventos lançáveis do Projeto PAREC. */
export const CATALOGO_EVENTOS_PROJETO_PAREC = [
  {
    value: 'parec_triagem',
    label: 'Triagem',
    etiqueta: 'P.AREC-TRIAGEM',
    situacao: 'Processo recebido, em triagem formal',
  },
  {
    value: 'parec_aceito',
    label: 'Aceito',
    etiqueta: 'P.AREC-ACEITO',
    situacao: 'Aceito na triagem formal, aguardando distribuição',
  },
  {
    value: 'parec_distribuido',
    label: 'Distribuído',
    etiqueta: 'P.AREC-DISTRIBUÍDO',
    situacao: 'Em verificação de entrada, análise de recorribilidade ou elaboração',
  },
  {
    value: 'parec_elaborado',
    label: 'Elaborado',
    etiqueta: 'P.AREC-ELABORADO',
    situacao: 'Recurso elaborado, aguardando assinatura ou interposição',
  },
  {
    value: 'parec_nao_recorrivel',
    label: 'Não recorrível',
    etiqueta: 'P.AREC-NÃO RECORRÍVEL',
    situacao: 'Manifestação fundamentada de não recorribilidade devolvida à origem',
  },
  {
    value: 'parec_edr',
    label: 'EDR',
    etiqueta: 'P.AREC-EDR',
    situacao: 'Devolvido por incidência de EDR vigente, com indicação do enunciado',
  },
  {
    value: 'parec_recusado',
    label: 'Recusado',
    etiqueta: 'P.AREC-RECUSADO',
    situacao: 'Não aceito na triagem formal ou inelegível na entrada',
  },
  {
    value: 'parec_nucleo',
    label: 'Núcleo',
    etiqueta: 'P.AREC-NUCLEO',
    situacao: 'Núcleo Especializado acionado',
  },
  {
    value: 'parec_concluido',
    label: 'Concluído',
    etiqueta: 'P.AREC-CONCLUÍDO',
    situacao: 'Recurso interposto e resultado registrado',
  },
];

export function eventoDoCatalogoProjetoParec(tipoEvento) {
  return CATALOGO_EVENTOS_PROJETO_PAREC.find((item) => item.value === tipoEvento) || null;
}

export function ehTipoEventoProjetoParec(tipoEvento) {
  return Boolean(eventoDoCatalogoProjetoParec(tipoEvento));
}

/** Opções mock para os selects do modal de lançamento (mesmo padrão do Novo atendimento). */
export const OPCOES_DEFENSOR_MOCK_PAREC = [
  'TESTE DEFENSOR',
  'HUMBERTO BORGES RIBEIRO',
  'RENATO SOUZA PEREIRA',
  'MARIANA LOPES FAGUNDES',
];

export const OPCOES_DEFENSORIA_MOCK_PAREC = [
  'UNIDADE DE SISTEMAS DE INFORMAÇÃO',
  'NÚCLEO DE RECURSOS — PROJETO PAREC',
  '1ª DEFENSORIA PÚBLICA ESPECIALIZADA CÍVEL DO FORO CENTRAL',
  '2ª DEFENSORIA PÚBLICA ESPECIALIZADA CÍVEL DO FORO CENTRAL',
];

/** Descrição exibida na lista/timeline: processo + situação da etiqueta + observação opcional. */
export function montaDescricaoEventoProjetoParec({ tipoEvento, processo, observacao } = {}) {
  const situacao = eventoDoCatalogoProjetoParec(tipoEvento)?.situacao || '';
  const obs = (observacao || '').trim();
  const partes = [];
  if (processo) partes.push(`Processo ${processo}`);
  if (situacao) partes.push(situacao);
  if (obs) partes.push(obs);
  return partes.length ? partes.join('. ') : '—';
}
