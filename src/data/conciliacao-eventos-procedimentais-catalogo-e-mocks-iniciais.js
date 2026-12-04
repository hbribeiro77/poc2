/**
 * Catálogo e mocks iniciais da PoC Conciliação:
 * - atendimento = contato real (métrica)
 * - evento = ato burocrático / procedimental / comunicação (não infla atendimento)
 * - observação fica na aba Observações da pasta (não na timeline de eventos)
 * - arquivamento da pasta (plenamente/parcialmente exitosa) lança evento automático na timeline
 */

import { eventoDoCatalogoProjetoParec } from './parec-eventos-catalogo-familias-e-tipos';

/** Lista plana (compatível com Select do Mantine e labels). */
export const CATALOGO_TIPOS_EVENTO_PROCEDIMENTAL_CONCILIACAO = [
  // Procedimentais clássicos
  { value: 'enviado_oficio', label: 'Enviado ofício', grupo: 'Ofícios e intimações' },
  { value: 'recebido_oficio', label: 'Recebido ofício', grupo: 'Ofícios e intimações' },
  { value: 'intimacao', label: 'Intimação', grupo: 'Ofícios e intimações' },
  { value: 'agendada_sessao', label: 'Agendada sessão', grupo: 'Sessão de entendimento' },
  { value: 'realizada_sessao', label: 'Realizada sessão', grupo: 'Sessão de entendimento' },
  // Avisos e comunicações extrajudiciais (destinatário = qualquer pessoa da pasta)
  { value: 'aviso_comunicacao_direta', label: 'Aviso / comunicação direta', grupo: 'Avisos e comunicações extrajudiciais' },
  {
    value: 'aviso_comunicacao_direta_frustrada',
    label: 'Aviso / comunicação direta frustrada',
    grupo: 'Avisos e comunicações extrajudiciais',
  },
  { value: 'email_enviado', label: 'E-mail enviado', grupo: 'Avisos e comunicações extrajudiciais' },
  { value: 'email_recebido', label: 'E-mail recebido', grupo: 'Avisos e comunicações extrajudiciais' },
  // Termo de entendimento (proposta + dívida + aceite/recusa + economia se aceita)
  { value: 'termo_de_entendimento', label: 'Termo de entendimento', grupo: 'Termo de entendimento' },
  // Encaminhamento / ajuizamento
  { value: 'encaminhamento_ajuizamento', label: 'Encaminhamento para ajuizamento', grupo: 'Ajuizamento' },
];

/** Eventos gerados automaticamente ao arquivar a pasta por motivo de conciliação. */
export const TIPOS_EVENTO_AUTO_POR_MOTIVO_ARQUIVAMENTO_CONCILIACAO = {
  'Conciliação plenamente exitosa': {
    value: 'conciliacao_plenamente_exitosa',
    label: 'Conciliação plenamente exitosa',
  },
  'Conciliação parcialmente exitosa': {
    value: 'conciliacao_parcialmente_exitosa',
    label: 'Conciliação parcialmente exitosa',
  },
};

/** Dados agrupados para o Select do modal “Novo evento”. */
export function montaDadosSelectAgrupadoTiposEventoProcedimentalConciliacao() {
  const porGrupo = new Map();
  for (const item of CATALOGO_TIPOS_EVENTO_PROCEDIMENTAL_CONCILIACAO) {
    const grupo = item.grupo || 'Outros';
    if (!porGrupo.has(grupo)) porGrupo.set(grupo, []);
    porGrupo.get(grupo).push({ value: item.value, label: item.label });
  }
  return [...porGrupo.entries()].map(([group, items]) => ({ group, items }));
}

export function labelDoTipoEventoProcedimentalConciliacao(tipoEvento) {
  const noCatalogo = CATALOGO_TIPOS_EVENTO_PROCEDIMENTAL_CONCILIACAO.find(
    (item) => item.value === tipoEvento
  )?.label;
  if (noCatalogo) return noCatalogo;
  const parec = eventoDoCatalogoProjetoParec(tipoEvento)?.etiqueta;
  if (parec) return parec;
  const auto = Object.values(TIPOS_EVENTO_AUTO_POR_MOTIVO_ARQUIVAMENTO_CONCILIACAO).find(
    (item) => item.value === tipoEvento
  )?.label;
  return auto || tipoEvento;
}

export const OPCOES_RESULTADO_TERMO_DE_ENTENDIMENTO_CONCILIACAO = [
  { value: 'aceita', label: 'Aceita' },
  { value: 'recusada', label: 'Recusada' },
];

/** Converte texto monetário BR (ex.: "R$ 5.000,00") em número. */
export function parseValorMonetarioBrasileiroParaNumero(texto) {
  if (texto == null || texto === '') return null;
  const limpo = String(texto)
    .replace(/[^\d,.-]/g, '')
    .replace(/\./g, '')
    .replace(',', '.');
  const n = Number(limpo);
  return Number.isFinite(n) ? n : null;
}

export function formatarValorMonetarioBrasileiro(numero) {
  if (numero == null || Number.isNaN(numero)) return '';
  return numero.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

/**
 * Economia estimada = dívida original − valor da proposta (somente se aceita e valores válidos).
 */
export function calculaEconomiaEstimadaTermoDeEntendimento({
  dividaOriginalDiscutida,
  valorProposta,
  resultadoProposta,
} = {}) {
  if ((resultadoProposta || '').trim().toLowerCase() !== 'aceita') return null;
  const divida = parseValorMonetarioBrasileiroParaNumero(dividaOriginalDiscutida);
  const proposta = parseValorMonetarioBrasileiroParaNumero(valorProposta);
  if (divida == null || proposta == null) return null;
  const economia = divida - proposta;
  if (economia < 0) return null;
  return {
    valorNumerico: economia,
    valorFormatado: formatarValorMonetarioBrasileiro(economia),
  };
}

/** Monta a descrição legível do Termo de entendimento a partir dos campos estruturados. */
export function montaDescricaoTermoDeEntendimentoConciliacao({
  quemFezProposta,
  valorProposta,
  resultadoProposta,
  dividaOriginalDiscutida,
  observacaoAdicional,
} = {}) {
  const proponente = (quemFezProposta || '').trim() || 'Parte não informada';
  const valor = (valorProposta || '').trim() || 'valor não informado';
  const resultadoRaw = (resultadoProposta || '').trim().toLowerCase();
  const resultadoLabel =
    OPCOES_RESULTADO_TERMO_DE_ENTENDIMENTO_CONCILIACAO.find((o) => o.value === resultadoRaw)?.label ||
    (resultadoRaw ? resultadoRaw : 'resultado não informado');

  let base = `${proponente} propôs ${valor} — ${resultadoLabel.toLowerCase()}.`;

  const divida = (dividaOriginalDiscutida || '').trim();
  if (divida) {
    base += ` Dívida original discutida: ${divida}.`;
  }

  const economia = calculaEconomiaEstimadaTermoDeEntendimento({
    dividaOriginalDiscutida,
    valorProposta,
    resultadoProposta,
  });
  if (economia) {
    base += ` Economia estimada: ${economia.valorFormatado}.`;
  }

  const obs = (observacaoAdicional || '').trim();
  return obs ? `${base} ${obs}` : base;
}

export function ehTipoEventoTermoDeEntendimentoConciliacao(tipoEvento) {
  return tipoEvento === 'termo_de_entendimento';
}

/**
 * Soma as economias dos termos aceitos na pasta (economia do assistido).
 * Usa `economiaEstimada` quando já calculada; senão recalcula pelos campos do termo.
 */
export function calculaTotalEconomiaAssistidoNosTermosAceitos(eventos = []) {
  let total = 0;
  for (const evento of eventos || []) {
    if (!ehTipoEventoTermoDeEntendimentoConciliacao(evento.tipoEvento)) continue;
    if ((evento.resultadoProposta || '').trim().toLowerCase() !== 'aceita') continue;

    const jaFormatada = parseValorMonetarioBrasileiroParaNumero(evento.economiaEstimada);
    if (jaFormatada != null) {
      total += jaFormatada;
      continue;
    }

    const recalculada = calculaEconomiaEstimadaTermoDeEntendimento({
      dividaOriginalDiscutida: evento.dividaOriginalDiscutida,
      valorProposta: evento.valorProposta,
      resultadoProposta: evento.resultadoProposta,
    });
    if (recalculada) total += recalculada.valorNumerico;
  }

  return {
    valorNumerico: total,
    valorFormatado: formatarValorMonetarioBrasileiro(total),
  };
}

export function ehTipoEventoAvisoComunicacaoDiretaConciliacao(tipoEvento) {
  return tipoEvento === 'aviso_comunicacao_direta';
}

export function ehTipoEventoAvisoComunicacaoDiretaFrustradaConciliacao(tipoEvento) {
  return tipoEvento === 'aviso_comunicacao_direta_frustrada';
}

/** Aviso (ok ou frustrado) exige destinatário entre as pessoas da pasta. */
export function ehTipoEventoAvisoComDestinatarioNaPastaConciliacao(tipoEvento) {
  return (
    ehTipoEventoAvisoComunicacaoDiretaConciliacao(tipoEvento) ||
    ehTipoEventoAvisoComunicacaoDiretaFrustradaConciliacao(tipoEvento)
  );
}

export function montaDescricaoAvisoComunicacaoDiretaConciliacao({
  pessoaContato,
  frustrada = false,
  observacaoAdicional,
} = {}) {
  const pessoa = (pessoaContato || '').trim() || 'pessoa não informada';
  const base = frustrada
    ? `Aviso / comunicação direta frustrada com ${pessoa}.`
    : `Aviso / comunicação direta para ${pessoa}.`;
  const obs = (observacaoAdicional || '').trim();
  return obs ? `${base} ${obs}` : base;
}

/** Autor padrão de eventos procedimentais (equipe da Câmara Conciliar Público). */
export const AUTOR_PADRAO_EVENTOS_PROCEDIMENTAIS_CAMARA_CONCILIAR = 'Renato Souza Pereira';

export function montaEventoAutomaticoArquivamentoPorConciliacao({
  motivo,
  observacao,
  dataBr,
  autor = AUTOR_PADRAO_EVENTOS_PROCEDIMENTAIS_CAMARA_CONCILIAR,
} = {}) {
  const meta = TIPOS_EVENTO_AUTO_POR_MOTIVO_ARQUIVAMENTO_CONCILIACAO[motivo];
  if (!meta) return null;
  const obs = (observacao || '').trim();
  return {
    id: `evt-arquivamento-${Date.now()}`,
    kind: 'evento',
    tipoEvento: meta.value,
    data: dataBr,
    descricao: obs
      ? `Pasta arquivada — ${motivo}. ${obs}`
      : `Pasta arquivada — ${motivo}.`,
    autor,
    geradoPorArquivamento: true,
  };
}

/** Converte DD/MM/YYYY → timestamp para ordenação. */
export function timestampOrdenacaoDataBrasileiraDdMmYyyy(dataBr) {
  if (!dataBr || typeof dataBr !== 'string') return 0;
  const [dia, mes, ano] = dataBr.split('/');
  const t = new Date(Number(ano), Number(mes) - 1, Number(dia)).getTime();
  return Number.isNaN(t) ? 0 : t;
}

/**
 * Narrativa mock (PoC) — superendividamento (jornada Câmara Conciliar):
 * atendimento → ofícios/pré-sessão → sessão → termos (Banrisul aceito com economia /
 * Santander recusado) → encaminhamento ajuizamento + peça.
 * Arquivamento plenamente/parcialmente exitoso = motivo da pasta (lança evento na timeline).
 */
/**
 * `ordemNaTimeline` define a sequência no mesmo dia.
 * 1 atendimento Montenegro · ofícios · agendada · aviso frustrado (Rodolfo) ·
 * avisos bancos · aviso ao assistido (18/06) · sessão · termos · ajuizamento.
 */
export const ATENDIMENTOS_MOCK_INICIAIS_CONCILIACAO_POM = [
  {
    id: 'atd-mock-1',
    kind: 'atendimento',
    data: '05/05/2026',
    ordemNaTimeline: 1,
    situacao: 'Finalizado',
    relato:
      'Atendimento inicial na comarca de Montenegro. Assistido superendividado, com dívidas junto a Banrisul e Santander. Identificada demanda para o setor especializado (Conciliar Público) e criada tarefa de encaminhamento à Câmara.',
    providencia: 'PROVIDÊNCIA EXTRAJUDICIAL',
    assistido: 'RODOLFO ALMEIDA COSTA',
    defensoria: 'DEFENSORIA PÚBLICA DE MONTENEGRO',
    formaAtendimento: 'Presencial',
    registradoPor: 'Humberto Borges Ribeiro',
    tarefa:
      'Encaminhar demanda de superendividamento à Câmara Conciliar Público (em andamento por Renato Souza Pereira)',
  },
];

export const EVENTOS_PROCEDIMENTAIS_MOCK_INICIAIS_CONCILIACAO_POM = [
  {
    id: 'evt-mock-1',
    kind: 'evento',
    tipoEvento: 'enviado_oficio',
    data: '12/05/2026',
    ordemNaTimeline: 2,
    descricao:
      'Ofício enviado ao Santander solicitando cópia do contrato firmado com o assistido.',
    autor: 'Ana Paula Ferreira',
  },
  {
    id: 'evt-mock-2',
    kind: 'evento',
    tipoEvento: 'enviado_oficio',
    data: '12/05/2026',
    ordemNaTimeline: 3,
    descricao: 'Ofício enviado ao Banrisul solicitando cópia do contrato e posição da dívida.',
    autor: 'Ana Paula Ferreira',
  },
  {
    id: 'evt-mock-3',
    kind: 'evento',
    tipoEvento: 'recebido_oficio',
    data: '22/05/2026',
    ordemNaTimeline: 4,
    descricao: 'Recebida resposta e cópia do contrato do Santander.',
    autor: 'Renato Souza Pereira',
  },
  {
    id: 'evt-mock-4',
    kind: 'evento',
    tipoEvento: 'recebido_oficio',
    data: '26/05/2026',
    ordemNaTimeline: 5,
    descricao: 'Recebida resposta e cópia do contrato do Banrisul.',
    autor: 'Renato Souza Pereira',
  },
  {
    id: 'evt-mock-5',
    kind: 'evento',
    tipoEvento: 'agendada_sessao',
    data: '02/06/2026',
    ordemNaTimeline: 6,
    descricao: 'Sessão de entendimento agendada para 20/06/2026, às 14h, com o assistido, Banrisul e Santander.',
    autor: 'Juliana Costa Silveira',
  },
  {
    id: 'evt-mock-6',
    kind: 'evento',
    tipoEvento: 'aviso_comunicacao_direta_frustrada',
    data: '03/06/2026',
    ordemNaTimeline: 7,
    pessoaContato: 'RODOLFO ALMEIDA COSTA',
    descricao: montaDescricaoAvisoComunicacaoDiretaConciliacao({
      pessoaContato: 'RODOLFO ALMEIDA COSTA',
      frustrada: true,
      observacaoAdicional: 'Não atendeu / caixa postal.',
    }),
    autor: 'Carlos Eduardo Mendes',
  },
  {
    id: 'evt-mock-7',
    kind: 'evento',
    tipoEvento: 'aviso_comunicacao_direta',
    data: '03/06/2026',
    ordemNaTimeline: 8,
    pessoaContato: 'BANRISUL',
    descricao: montaDescricaoAvisoComunicacaoDiretaConciliacao({
      pessoaContato: 'BANRISUL',
      observacaoAdicional: 'Aviso sobre a data da sessão e pedido de comparecimento.',
    }),
    autor: 'Juliana Costa Silveira',
  },
  {
    id: 'evt-mock-7b',
    kind: 'evento',
    tipoEvento: 'aviso_comunicacao_direta',
    data: '03/06/2026',
    ordemNaTimeline: 9,
    pessoaContato: 'SANTANDER',
    descricao: montaDescricaoAvisoComunicacaoDiretaConciliacao({
      pessoaContato: 'SANTANDER',
      observacaoAdicional: 'Aviso sobre a data da sessão e pedido de comparecimento.',
    }),
    autor: 'Juliana Costa Silveira',
  },
  {
    id: 'evt-mock-7c',
    kind: 'evento',
    tipoEvento: 'aviso_comunicacao_direta',
    data: '18/06/2026',
    ordemNaTimeline: 10,
    pessoaContato: 'RODOLFO ALMEIDA COSTA',
    descricao: montaDescricaoAvisoComunicacaoDiretaConciliacao({
      pessoaContato: 'RODOLFO ALMEIDA COSTA',
      observacaoAdicional:
        'Informado data, horário e local da sessão de entendimento (20/06/2026, às 14h), com Banrisul e Santander.',
    }),
    autor: 'Carlos Eduardo Mendes',
  },
  {
    id: 'evt-mock-8',
    kind: 'evento',
    tipoEvento: 'realizada_sessao',
    data: '20/06/2026',
    ordemNaTimeline: 11,
    descricao:
      'Sessão de entendimento realizada. Presentes o assistido e representantes do Banrisul e do Santander. Lavrado Termo de Entendimento com propostas e resultados por credor.',
    autor: 'Renato Souza Pereira',
  },
  {
    id: 'evt-mock-9',
    kind: 'evento',
    tipoEvento: 'termo_de_entendimento',
    data: '20/06/2026',
    ordemNaTimeline: 12,
    quemFezProposta: 'Banrisul',
    valorProposta: 'R$ 5.000,00',
    dividaOriginalDiscutida: 'R$ 9.000,00',
    resultadoProposta: 'aceita',
    economiaEstimada: 'R$ 4.000,00',
    descricao: montaDescricaoTermoDeEntendimentoConciliacao({
      quemFezProposta: 'Banrisul',
      valorProposta: 'R$ 5.000,00',
      dividaOriginalDiscutida: 'R$ 9.000,00',
      resultadoProposta: 'aceita',
    }),
    autor: 'Renato Souza Pereira',
  },
  {
    id: 'evt-mock-10',
    kind: 'evento',
    tipoEvento: 'termo_de_entendimento',
    data: '20/06/2026',
    ordemNaTimeline: 13,
    quemFezProposta: 'Santander',
    valorProposta: 'R$ 10.000,00',
    dividaOriginalDiscutida: 'R$ 18.000,00',
    resultadoProposta: 'recusada',
    economiaEstimada: null,
    descricao: montaDescricaoTermoDeEntendimentoConciliacao({
      quemFezProposta: 'Santander',
      valorProposta: 'R$ 10.000,00',
      dividaOriginalDiscutida: 'R$ 18.000,00',
      resultadoProposta: 'recusada',
    }),
    autor: 'Renato Souza Pereira',
  },
  {
    id: 'evt-mock-11',
    kind: 'evento',
    tipoEvento: 'encaminhamento_ajuizamento',
    data: '24/06/2026',
    ordemNaTimeline: 14,
    descricao:
      'Encaminhamento para ajuizamento em relação ao Santander, com o qual não houve acordo na sessão.',
    autor: 'Juliana Costa Silveira',
  },
];
