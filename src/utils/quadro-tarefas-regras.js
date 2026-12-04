/**
 * Regras puras dos quadros de tarefas, iguais para qualquer setor.
 * - A etiqueta embute o setor dono no id (`setor::slug`). As de uso geral não têm setor.
 * - Quadro = { id, nome, etiquetaId, colunas }. Coluna = id de etiqueta do setor ou SEM_ETIQUETAS.
 * - `etiquetaId` (opcional) é a etiqueta do quadro: ele só mostra tarefas com ela e mover cartões nunca a retira.
 */
const SEPARADOR = '::';

export const SEM_ETIQUETAS = 'sem-etiquetas';
export const COLUNA_SEM_ETIQUETAS = { id: SEM_ETIQUETAS, nome: 'Sem etiquetas', cor: '#868e96' };

export const idEtiqueta = (setor, slug) => `${setor}${SEPARADOR}${slug}`;
export const setorDaEtiqueta = (id) => (id.includes(SEPARADOR) ? id.split(SEPARADOR)[0] : null);
const ehDoSetor = (setor) => (id) => setorDaEtiqueta(id) === setor;

/** Está no setor quem foi enviado a ele ou tem etiqueta dele, mesmo que o responsável mude. */
export const tarefaEhDoSetor = (tarefa, setor) =>
  tarefa.responsavelSetor === setor || tarefa.etiquetas.some(ehDoSetor(setor));

export const colunasDoQuadro = (quadro, etiquetas) =>
  quadro.colunas.map((id) => [COLUNA_SEM_ETIQUETAS, ...etiquetas].find((e) => e.id === id)).filter(Boolean);

export const tarefaEstaNoQuadro = (tarefa, quadro) => !quadro.etiquetaId || tarefa.etiquetas.includes(quadro.etiquetaId);

/** "Sem etiquetas" = sem etiqueta de nenhuma das colunas deste quadro. */
export const tarefaEstaNaColuna = (tarefa, quadro, colunaId) =>
  tarefaEstaNoQuadro(tarefa, quadro) &&
  (colunaId === SEM_ETIQUETAS
    ? !tarefa.etiquetas.some((id) => quadro.colunas.includes(id))
    : tarefa.etiquetas.includes(colunaId));

/** Sai a etiqueta da coluna de origem e entra a da coluna de destino. */
export function moverEntreColunas(tarefa, quadro, de, para) {
  if (para === SEM_ETIQUETAS) return tarefa.etiquetas.filter((id) => !quadro.colunas.includes(id));
  return [...tarefa.etiquetas.filter((id) => id !== de && id !== para), para];
}

/** O campo de etiquetas só mostra as do setor e as de uso geral; as de outros setores são preservadas. */
export const definirEtiquetas = (tarefa, setor, selecionadas) => [
  ...tarefa.etiquetas.filter((id) => !etiquetaVisivel(id, setor)),
  ...selecionadas,
];

let sequenciaEvento = 0;
/** `interno` guarda o setor dono do evento; sem ele, o evento é público. */
export function novoEvento(tipo, autor, texto, extras = {}) {
  sequenciaEvento += 1;
  return { id: `ev-${Date.now()}-${sequenciaEvento}`, tipo, autor, texto, ts: Date.now(), ...extras };
}

/** Eventos de etiqueta de um setor só aparecem para ele; `null` = visão de quem é de fora. */
export const historicoVisivel = (tarefa, setor) => tarefa.historico.filter((ev) => !ev.interno || ev.interno === setor);

export const etiquetaVisivel = (id, setor) => !setorDaEtiqueta(id) || setorDaEtiqueta(id) === setor;
