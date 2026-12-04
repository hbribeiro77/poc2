'use client';

import { useState } from 'react';
import { ActionIcon, Alert, Box, Button, ColorSwatch, Group, Menu, Modal, Select, Stack, Switch, Tabs, Text, TextInput } from '@mantine/core';
import { IconChevronLeft, IconChevronRight, IconGripVertical, IconPlus, IconTrash } from '@tabler/icons-react';
import { CORES_ETIQUETAS, ETIQUETAS_USO_GERAL } from '../../data/quadro-tarefas-defensoria-mocks';
import { COLUNA_SEM_ETIQUETAS, SEM_ETIQUETAS, colunasDoQuadro, idEtiqueta } from '../../utils/quadro-tarefas-regras';

const normaliza = (nome) => nome.trim().toLowerCase();

/**
 * Cria ou edita um quadro. As etiquetas são do setor e servem a todos os quadros; a etiqueta do quadro e as colunas são deste.
 * Trabalha em rascunho: montar só quando aberto.
 */
export default function ConfigurarQuadroModal({ titulo, setor, inicial, etiquetas, outrosQuadros, tarefas, onClose, onSalvar }) {
  const [nome, setNome] = useState(inicial.nome);
  const [colunas, setColunas] = useState(inicial.colunas);
  const [etiquetaId, setEtiquetaId] = useState(inicial.etiquetaId || null);
  const [rascunho, setRascunho] = useState(etiquetas);
  const [excluindoId, setExcluindoId] = useState(null);
  const [arrastandoId, setArrastandoId] = useState(null);
  const novaVazia = (lista) => ({ nome: '', cor: CORES_ETIQUETAS[lista.length % CORES_ETIQUETAS.length], coluna: false });
  const [nova, setNova] = useState(() => novaVazia(etiquetas));

  const altera = (id, campos) => setRascunho((lista) => lista.map((e) => (e.id === id ? { ...e, ...campos } : e)));
  const usaComoColuna = (id, usar) => setColunas((ids) => (usar ? [...ids, id] : ids.filter((x) => x !== id)));

  const moveColuna = (id, indice) =>
    setColunas((ids) => {
      const ordem = ids.filter((x) => x !== id);
      ordem.splice(indice, 0, id);
      return ordem;
    });

  const erroNome = (etiqueta) => {
    if (!etiqueta.nome.trim()) return 'Informe um nome';
    if (rascunho.some((e) => e.id !== etiqueta.id && normaliza(e.nome) === normaliza(etiqueta.nome))) return 'O setor já tem esta etiqueta';
    return null;
  };
  const avisoGeral = (etiqueta) => {
    const geral = ETIQUETAS_USO_GERAL.find((e) => normaliza(e.nome) === normaliza(etiqueta.nome));
    return geral ? `Já existe a etiqueta de uso geral “${geral.nome}”. Prefira usá-la.` : null;
  };

  /** Etiqueta digitada, ainda não criada, entra também ao salvar, para não se perder. */
  const comNova = () => {
    const id = idEtiqueta(setor, `eq-${Date.now()}`);
    return {
      lista: [...rascunho, { id, nome: nova.nome.trim(), cor: nova.cor }],
      cols: nova.coluna ? [...colunas, id] : colunas,
    };
  };
  const erroNova = nova.nome.trim() ? erroNome(nova) : null;
  const adiciona = () => {
    if (!nova.nome.trim() || erroNova) return;
    const { lista, cols } = comNova();
    setRascunho(lista);
    setColunas(cols);
    setNova(novaVazia(lista));
  };

  const usoTarefas = (id) => tarefas.filter((t) => t.etiquetas.includes(id)).length;
  const usoQuadros = (id) => outrosQuadros.filter((q) => q.etiquetaId === id || q.colunas.includes(id));
  const exclui = (id) => {
    setRascunho((lista) => lista.filter((e) => e.id !== id));
    setColunas((ids) => ids.filter((x) => x !== id));
    if (etiquetaId === id) setEtiquetaId(null);
    setExcluindoId(null);
  };

  const impedimento = !nome.trim()
    ? 'Dê um nome ao quadro.'
    : outrosQuadros.some((q) => normaliza(q.nome) === normaliza(nome))
      ? 'O setor já tem um quadro com este nome.'
      : excluindoId
        ? 'Confirme ou cancele a exclusão da etiqueta.'
        : erroNova || rascunho.some((e) => erroNome(e))
          ? 'Corrija as etiquetas.'
          : null;

  const seletorDeCor = (etiqueta, aoEscolher) => (
    <Menu position="bottom-start" withinPortal>
      <Menu.Target>
        <ActionIcon variant="default" size={36} aria-label={`Cor da etiqueta ${etiqueta.nome || 'nova'}`}>
          <ColorSwatch color={etiqueta.cor} size={18} radius={4} />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        <Group gap={6} p={6} w={150}>
          {CORES_ETIQUETAS.map((cor) => (
            <Menu.Item key={cor} p={4} w={28} aria-label={`Cor ${cor}`} onClick={() => aoEscolher(cor)}>
              <ColorSwatch color={cor} size={18} radius={4} />
            </Menu.Item>
          ))}
        </Group>
      </Menu.Dropdown>
    </Menu>
  );

  return (
    <Modal opened onClose={onClose} title={<Text component="span" fw={700}>{titulo}</Text>} size="xl" centered>
      <TextInput
        data-autofocus
        label="Nome do quadro"
        maxLength={40}
        mb="md"
        value={nome}
        onChange={(e) => setNome(e.currentTarget.value)}
      />
      <Select
        label="Etiqueta do quadro (opcional)"
        description="O quadro mostra só as tarefas com esta etiqueta, e mover os cartões não a retira."
        placeholder="Nenhuma: mostra todas as tarefas do setor"
        clearable
        searchable
        mb="md"
        value={etiquetaId}
        data={rascunho.filter((e) => e.nome.trim()).map((e) => ({ value: e.id, label: e.nome }))}
        onChange={(id) => {
          setEtiquetaId(id);
          // A etiqueta do quadro não pode ser coluna dele, senão sairia ao mover.
          setColunas((ids) => ids.filter((x) => x !== id));
        }}
      />
      <Tabs defaultValue="etiquetas" color="teal">
        <Tabs.List>
          <Tabs.Tab value="etiquetas">Criar etiquetas</Tabs.Tab>
          <Tabs.Tab value="colunas">Ordenar colunas</Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="etiquetas" pt="md">
          <Stack gap="sm">
            <Box p="sm" style={{ background: '#f8f9fa', border: '1px solid #e9ecef', borderRadius: 8 }}>
              <Group gap="xs" wrap="nowrap" align="flex-start">
                {seletorDeCor(nova, (cor) => setNova({ ...nova, cor }))}
                <TextInput
                  style={{ flex: 1 }}
                  aria-label="Nome da nova etiqueta"
                  placeholder="Nome da nova etiqueta"
                  maxLength={40}
                  value={nova.nome}
                  error={erroNova}
                  onChange={(e) => setNova({ ...nova, nome: e.currentTarget.value })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') adiciona();
                  }}
                />
                <Switch
                  mt={8}
                  color="teal"
                  label="Usar como coluna"
                  checked={nova.coluna}
                  onChange={(e) => setNova({ ...nova, coluna: e.currentTarget.checked })}
                />
                <Button color="#2f6f5b" leftSection={<IconPlus size={16} />} disabled={!nova.nome.trim() || !!erroNova} onClick={adiciona}>
                  Criar
                </Button>
              </Group>
              <Text size="xs" c={avisoGeral(nova) ? 'orange.9' : 'dimmed'} mt={6}>
                {avisoGeral(nova) || 'Só este setor vê estas etiquetas. Não inclua dados de assistidos no nome.'}
              </Text>
            </Box>
            <Text size="sm" fw={600}>
              Etiquetas do setor ({rascunho.length})
            </Text>
            <Text size="xs" c="dimmed">
              Valem para todos os quadros do setor. “Usar como coluna” vale só para este quadro.
            </Text>
            <Group gap="xs" wrap="nowrap" justify="space-between" pr={38} mih={36}>
              <Group gap="xs" wrap="nowrap">
                <Box w={36} style={{ display: 'flex', justifyContent: 'center' }}>
                  <ColorSwatch color={COLUNA_SEM_ETIQUETAS.cor} size={18} radius={4} />
                </Box>
                <Text size="sm">
                  Sem etiquetas{' '}
                  <Text span size="xs" c="dimmed">
                    tarefas sem etiqueta de nenhuma coluna deste quadro
                  </Text>
                </Text>
              </Group>
              <Switch
                color="teal"
                label="Usar como coluna"
                aria-label="Usar Sem etiquetas como coluna"
                checked={colunas.includes(SEM_ETIQUETAS)}
                onChange={(e) => {
                  const usar = e.currentTarget.checked;
                  setColunas((ids) => (usar ? [SEM_ETIQUETAS, ...ids] : ids.filter((x) => x !== SEM_ETIQUETAS)));
                }}
              />
            </Group>
            {rascunho.map((etiqueta) => (
              <Box key={etiqueta.id}>
                <Group gap="xs" wrap="nowrap" align="flex-start">
                  {seletorDeCor(etiqueta, (cor) => altera(etiqueta.id, { cor }))}
                  <TextInput
                    style={{ flex: 1 }}
                    aria-label="Nome da etiqueta"
                    maxLength={40}
                    value={etiqueta.nome}
                    error={erroNome(etiqueta)}
                    onChange={(e) => altera(etiqueta.id, { nome: e.currentTarget.value })}
                  />
                  <Switch
                    mt={8}
                    color="teal"
                    label={etiqueta.id === etiquetaId ? 'Etiqueta do quadro' : 'Usar como coluna'}
                    aria-label={`Usar ${etiqueta.nome} como coluna`}
                    disabled={etiqueta.id === etiquetaId}
                    checked={colunas.includes(etiqueta.id)}
                    onChange={(e) => usaComoColuna(etiqueta.id, e.currentTarget.checked)}
                  />
                  <ActionIcon
                    mt={4}
                    variant="subtle"
                    color="red"
                    aria-label={`Excluir ${etiqueta.nome}`}
                    onClick={() =>
                      usoTarefas(etiqueta.id) + usoQuadros(etiqueta.id).length > 0 ? setExcluindoId(etiqueta.id) : exclui(etiqueta.id)
                    }
                  >
                    <IconTrash size={16} />
                  </ActionIcon>
                </Group>
                {excluindoId === etiqueta.id && (
                  <Alert color="orange" mt="xs" p="sm">
                    <Text size="sm">
                      Será retirada de {usoTarefas(etiqueta.id)} tarefa(s)
                      {usoQuadros(etiqueta.id).length > 0 &&
                        ` e destes quadros: ${usoQuadros(etiqueta.id).map((q) => q.nome).join(', ')}`}
                      .
                      {outrosQuadros.some((q) => q.etiquetaId === etiqueta.id) &&
                        ' Quadro que a tem como etiqueta própria passa a mostrar todas as tarefas do setor.'}
                    </Text>
                    <Group gap="xs" mt="xs">
                      <Button size="xs" variant="default" onClick={() => setExcluindoId(null)}>
                        Manter etiqueta
                      </Button>
                      <Button size="xs" color="red" onClick={() => exclui(etiqueta.id)}>
                        Excluir etiqueta
                      </Button>
                    </Group>
                  </Alert>
                )}
                {avisoGeral(etiqueta) && (
                  <Text size="xs" c="orange.9" mt={4} ml={44}>
                    {avisoGeral(etiqueta)}
                  </Text>
                )}
              </Box>
            ))}
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="colunas" pt="md">
          <Text size="sm" c="dimmed" mb="sm">
            {colunas.length === 0
              ? 'Marque “Usar como coluna” em “Criar etiquetas” para acrescentar colunas.'
              : 'Arraste ou use as setas.'}
          </Text>
          <Group gap="xs" wrap="nowrap" align="stretch" pb="xs" style={{ overflowX: 'auto' }}>
            {colunasDoQuadro({ colunas }, rascunho).map((etapa) => {
              const i = colunas.indexOf(etapa.id);
              return (
                <Box
                  key={etapa.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', etapa.id);
                    setArrastandoId(etapa.id);
                  }}
                  onDragEnd={() => setArrastandoId(null)}
                  onDragOver={(e) => {
                    if (arrastandoId) e.preventDefault();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (arrastandoId) moveColuna(arrastandoId, i);
                    setArrastandoId(null);
                  }}
                  style={{
                    flex: '1 0 120px',
                    width: 120,
                    minHeight: 110,
                    padding: '14px 8px 8px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    borderRadius: 8,
                    background: '#fff',
                    boxShadow: `inset 0 4px 0 ${etapa.cor}, inset 0 0 0 1px #dee2e6`,
                    opacity: arrastandoId === etapa.id ? 0.45 : 1,
                    cursor: 'grab',
                  }}
                >
                  <Text size="sm" fw={600} style={{ overflowWrap: 'anywhere' }}>
                    {etapa.nome || '(sem nome)'}
                  </Text>
                    <Group justify="space-between" gap={0} wrap="nowrap">
                      <ActionIcon variant="subtle" color="gray" aria-label={`Mover ${etapa.nome} para a esquerda`} disabled={i === 0} onClick={() => moveColuna(etapa.id, i - 1)}>
                        <IconChevronLeft size={16} />
                      </ActionIcon>
                      <IconGripVertical size={16} color="#adb5bd" aria-hidden />
                      <ActionIcon variant="subtle" color="gray" aria-label={`Mover ${etapa.nome} para a direita`} disabled={i === colunas.length - 1} onClick={() => moveColuna(etapa.id, i + 1)}>
                        <IconChevronRight size={16} />
                      </ActionIcon>
                    </Group>
                </Box>
              );
            })}
          </Group>
        </Tabs.Panel>
      </Tabs>

      <Group justify="flex-end" mt="lg">
        {impedimento && (
          <Text size="xs" c="dimmed">
            {impedimento}
          </Text>
        )}
        <Button variant="default" onClick={onClose}>
          Cancelar
        </Button>
        <Button
          color="#2f6f5b"
          disabled={!!impedimento}
          onClick={() => {
            const { lista, cols } = nova.nome.trim() ? comNova() : { lista: rascunho, cols: colunas };
            onSalvar(
              { ...inicial, nome: nome.trim(), etiquetaId, colunas: cols },
              lista.map((e) => ({ ...e, nome: e.nome.trim() }))
            );
          }}
        >
          Salvar quadro
        </Button>
      </Group>
    </Modal>
  );
}
