'use client';

import React, { useMemo, useState } from 'react';
import {
  Box,
  Title,
  Group,
  ThemeIcon,
  Table,
  Text,
  Badge,
  SegmentedControl,
  Paper,
  Tooltip,
  Button,
  Stack,
  Modal,
} from '@mantine/core';
import { IconLayoutDashboard, IconFileText, IconPointFilled, IconUser } from '@tabler/icons-react';
import {
  ehTipoEventoAvisoComDestinatarioNaPastaConciliacao,
  ehTipoEventoAvisoComunicacaoDiretaFrustradaConciliacao,
  ehTipoEventoTermoDeEntendimentoConciliacao,
  labelDoTipoEventoProcedimentalConciliacao,
  timestampOrdenacaoDataBrasileiraDdMmYyyy,
} from '../../data/conciliacao-eventos-procedimentais-catalogo-e-mocks-iniciais';
import { labelBotaoPecaTimeline } from '../../data/conciliacao-pecas-mock-para-timeline-visao-geral';
import ConciliacaoModalPreviewConteudoMockadoPecaJuridica from '../ConciliacaoModalPreviewConteudoMockadoPecaJuridica/ConciliacaoModalPreviewConteudoMockadoPecaJuridica';

const COR_PECAS_OFICIOS = '#e67e22';
const COR_ATENDIMENTO = 'teal';

function BadgeTipoComTooltipSeTruncado({ label, color, variant = 'light' }) {
  return (
    <Tooltip label={label} withArrow multiline maw={320} position="top-start">
      <Badge
        color={color}
        variant={variant}
        style={{
          maxWidth: '100%',
          height: 'auto',
          display: 'inline-block',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          verticalAlign: 'middle',
          lineHeight: 1.35,
          paddingTop: 6,
          paddingBottom: 6,
        }}
      >
        {label}
      </Badge>
    </Tooltip>
  );
}

function montaLabelBotaoAtendimento(providencia) {
  const p = (providencia || 'ATENDIMENTO').toString().trim();
  return `ATENDIMENTO - ${p}`;
}

/**
 * Visão Geral da PoC Conciliação: timeline unificada com filtro
 * Atendimentos | Eventos | Peças | Tudo (ordem cronológica).
 * Coluna Evento = numeração crescente na história da pasta (1 = mais antigo).
 */
export default function ConciliacaoLinhaDoTempoUnificadaAtendimentosEEventos({
  atendimentos = [],
  eventos = [],
  pecas = [],
}) {
  const [filtroVisualizacaoTimeline, setFiltroVisualizacaoTimeline] = useState('tudo');
  const [pecaSelecionadaParaPreview, setPecaSelecionadaParaPreview] = useState(null);
  const [atendimentoSelecionadoParaPreview, setAtendimentoSelecionadoParaPreview] = useState(null);

  const itensUnificadosOrdenados = useMemo(() => {
    const itensAtendimentos = (atendimentos || []).map((a) => ({
      id: `timeline-atd-${a.id}`,
      kind: 'atendimento',
      data: a.data,
      titulo: 'Atendimento',
      descricao: a.relato || a.fullRelato || '—',
      nomeUsuario: a.registradoPor || a.autor || 'Humberto Borges Ribeiro',
      assistido: a.assistido || '',
      providencia: a.providencia || '',
      tarefa: a.tarefa || '',
      labelBotaoAtendimento: montaLabelBotaoAtendimento(a.providencia),
      atendimentoOriginal: a,
      sortKey: timestampOrdenacaoDataBrasileiraDdMmYyyy(a.data),
      ordemNaTimeline: a.ordemNaTimeline ?? Number.MAX_SAFE_INTEGER,
    }));

    const itensEventos = (eventos || []).map((e) => ({
      id: `timeline-evt-${e.id}`,
      kind: 'evento',
      data: e.data,
      titulo: labelDoTipoEventoProcedimentalConciliacao(e.tipoEvento),
      descricao: e.descricao || '—',
      nomeUsuario: e.autor || '',
      ehTermo: ehTipoEventoTermoDeEntendimentoConciliacao(e.tipoEvento),
      ehAvisoComDestinatario: ehTipoEventoAvisoComDestinatarioNaPastaConciliacao(e.tipoEvento),
      ehAvisoFrustrado: ehTipoEventoAvisoComunicacaoDiretaFrustradaConciliacao(e.tipoEvento),
      quemFezProposta: e.quemFezProposta || '',
      valorProposta: e.valorProposta || '',
      dividaOriginalDiscutida: e.dividaOriginalDiscutida || '',
      economiaEstimada: e.economiaEstimada || '',
      resultadoProposta: e.resultadoProposta || '',
      pessoaContato: e.pessoaContato || '',
      sortKey: timestampOrdenacaoDataBrasileiraDdMmYyyy(e.data),
      ordemNaTimeline: e.ordemNaTimeline ?? Number.MAX_SAFE_INTEGER,
    }));

    const itensPecas = (pecas || []).map((p) => ({
      id: `timeline-peca-${p.id}`,
      kind: 'peca',
      data: p.data,
      titulo: 'Peças e ofícios',
      descricao: '',
      nomeUsuario: p.criadoPor || '',
      assistido: p.requerentes || '',
      tipoPeca: p.tipo || '',
      tarefa: p.tarefa || '',
      labelBotaoPeca: labelBotaoPecaTimeline(p.tipo),
      pecaOriginal: p,
      sortKey: timestampOrdenacaoDataBrasileiraDdMmYyyy(p.data),
      ordemNaTimeline: p.ordemNaTimeline ?? Number.MAX_SAFE_INTEGER,
    }));

    const todos = [...itensAtendimentos, ...itensEventos, ...itensPecas]
      .sort(
        (x, y) =>
          x.sortKey - y.sortKey ||
          x.ordemNaTimeline - y.ordemNaTimeline ||
          x.id.localeCompare(y.id)
      )
      .map((item, indice) => ({ ...item, numeroEvento: indice + 1 }));

    let lista = [];
    if (filtroVisualizacaoTimeline === 'atendimentos') {
      lista = todos.filter((i) => i.kind === 'atendimento');
    } else if (filtroVisualizacaoTimeline === 'eventos') {
      lista = todos.filter((i) => i.kind === 'evento');
    } else if (filtroVisualizacaoTimeline === 'pecas') {
      lista = todos.filter((i) => i.kind === 'peca');
    } else {
      lista = todos;
    }

    return [...lista].sort((x, y) => y.numeroEvento - x.numeroEvento);
  }, [atendimentos, eventos, pecas, filtroVisualizacaoTimeline]);

  const corBadgeTipo = (kind) => {
    if (kind === 'atendimento') return COR_ATENDIMENTO;
    if (kind === 'peca') return COR_PECAS_OFICIOS;
    return 'violet';
  };

  return (
    <Paper withBorder p="md" radius="md" mt="md">
      <Group justify="space-between" mb="lg" align="flex-start" wrap="wrap">
        <Group>
          <ThemeIcon variant="light" size="xl" color="blue">
            <IconLayoutDashboard style={{ width: '70%', height: '70%' }} />
          </ThemeIcon>
          <Box>
            <Title order={3} c="blue.7">
              Visão Geral
            </Title>
            <Text size="xs" c="dimmed">
              Linha do tempo: atendimentos, eventos procedimentais e peças.
            </Text>
          </Box>
        </Group>

        <SegmentedControl
          value={filtroVisualizacaoTimeline}
          onChange={setFiltroVisualizacaoTimeline}
          data={[
            { label: 'Atendimentos', value: 'atendimentos' },
            { label: 'Eventos', value: 'eventos' },
            { label: 'Peças', value: 'pecas' },
            { label: 'Tudo', value: 'tudo' },
          ]}
          aria-label="Filtro da linha do tempo"
        />
      </Group>

      <Table striped highlightOnHover withTableBorder layout="fixed">
        <Table.Thead>
          <Table.Tr>
            <Table.Th style={{ width: 72 }}>Evento</Table.Th>
            <Table.Th style={{ width: 110 }}>Data</Table.Th>
            <Table.Th style={{ width: 260, minWidth: 220 }}>Tipo</Table.Th>
            <Table.Th>Descrição</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {itensUnificadosOrdenados.length === 0 ? (
            <Table.Tr>
              <Table.Td colSpan={4}>
                <Text c="dimmed" size="sm" ta="center" py="md">
                  Nenhum item para este filtro.
                </Text>
              </Table.Td>
            </Table.Tr>
          ) : (
            itensUnificadosOrdenados.map((item) => (
              <Table.Tr key={item.id}>
                <Table.Td>
                  <Text fw={700} size="sm">
                    {item.numeroEvento}
                  </Text>
                </Table.Td>
                <Table.Td>{item.data}</Table.Td>
                <Table.Td>
                  <BadgeTipoComTooltipSeTruncado
                    label={item.titulo}
                    color={corBadgeTipo(item.kind)}
                    variant="light"
                  />
                </Table.Td>
                <Table.Td>
                  {item.kind === 'peca' ? (
                    <Group justify="space-between" align="flex-start" wrap="nowrap" gap="sm">
                      <Stack gap={4} align="flex-start" style={{ flex: 1, minWidth: 0 }}>
                        <Text size="sm">
                          Elaborada peça do tipo{' '}
                          <Text span fw={700}>
                            {item.tipoPeca || '—'}
                          </Text>{' '}
                          para{' '}
                          <Text span fw={700}>
                            {item.assistido || 'ASSISTIDO'}
                          </Text>
                        </Text>
                        {item.tarefa ? (
                          <Group gap={4} wrap="nowrap" align="flex-start">
                            <IconPointFilled size={12} style={{ marginTop: 3, flexShrink: 0 }} />
                            <Text size="xs" c="dimmed" td="underline">
                              Tarefa: {item.tarefa}
                            </Text>
                          </Group>
                        ) : null}
                        {item.nomeUsuario ? (
                          <Text size="xs" c="dimmed">
                            {item.nomeUsuario}
                          </Text>
                        ) : null}
                      </Stack>
                      <Button
                        size="xs"
                        radius="xl"
                        leftSection={<IconFileText size={12} />}
                        onClick={() => setPecaSelecionadaParaPreview(item)}
                        style={{
                          backgroundColor: COR_PECAS_OFICIOS,
                          borderColor: COR_PECAS_OFICIOS,
                          flexShrink: 0,
                          alignSelf: 'center',
                        }}
                        tt="uppercase"
                        fz={10}
                      >
                        {item.labelBotaoPeca}
                      </Button>
                    </Group>
                  ) : item.kind === 'atendimento' ? (
                    <Group justify="space-between" align="flex-start" wrap="nowrap" gap="sm">
                      <Stack gap={4} align="flex-start" style={{ flex: 1, minWidth: 0 }}>
                        <Text size="sm">
                          Atendimento para{' '}
                          <Text span fw={700}>
                            {item.assistido || 'ASSISTIDO'}
                          </Text>{' '}
                          cuja providência é{' '}
                          <Text span fw={700}>
                            {item.providencia || '—'}
                          </Text>
                        </Text>
                        {item.tarefa ? (
                          <Group gap={4} wrap="nowrap" align="flex-start">
                            <IconPointFilled size={12} style={{ marginTop: 3, flexShrink: 0 }} />
                            <Text size="xs" c="dimmed" td="underline">
                              Tarefa: {item.tarefa}
                            </Text>
                          </Group>
                        ) : null}
                        {item.nomeUsuario ? (
                          <Text size="xs" c="dimmed">
                            {item.nomeUsuario}
                          </Text>
                        ) : null}
                      </Stack>
                      <Button
                        size="xs"
                        color="teal"
                        radius="xl"
                        leftSection={<IconUser size={12} />}
                        onClick={() => setAtendimentoSelecionadoParaPreview(item)}
                        tt="uppercase"
                        fz={10}
                        style={{ flexShrink: 0, alignSelf: 'center' }}
                      >
                        {item.labelBotaoAtendimento}
                      </Button>
                    </Group>
                  ) : item.ehTermo ? (
                    <Stack gap={4} align="flex-start">
                      <Group gap="xs" wrap="wrap">
                        <Text size="sm">
                          <Text span fw={700}>
                            {item.quemFezProposta || 'Parte'}
                          </Text>
                          {' propôs '}
                          <Text span fw={700}>
                            {item.valorProposta || '—'}
                          </Text>
                          {item.dividaOriginalDiscutida ? (
                            <>
                              {' '}
                              (dívida original {item.dividaOriginalDiscutida})
                            </>
                          ) : null}
                        </Text>
                        <Badge
                          size="sm"
                          variant="light"
                          color={item.resultadoProposta === 'aceita' ? 'teal' : 'red'}
                        >
                          {item.resultadoProposta === 'aceita' ? 'Aceita' : 'Recusada'}
                        </Badge>
                      </Group>
                      {item.economiaEstimada && item.resultadoProposta === 'aceita' ? (
                        <Text size="xs" c="teal.7" fw={600}>
                          Economia estimada: {item.economiaEstimada}
                        </Text>
                      ) : null}
                      {item.nomeUsuario ? (
                        <Text size="xs" c="dimmed">
                          {item.nomeUsuario}
                        </Text>
                      ) : null}
                    </Stack>
                  ) : item.ehAvisoComDestinatario ? (
                    <Stack gap={4} align="flex-start">
                      <Text size="sm">
                        {item.ehAvisoFrustrado
                          ? 'Aviso / comunicação direta frustrada com '
                          : 'Aviso / comunicação direta para '}
                        <Text span fw={700}>
                          {item.pessoaContato || 'pessoa não informada'}
                        </Text>
                      </Text>
                      {item.nomeUsuario ? (
                        <Text size="xs" c="dimmed">
                          {item.nomeUsuario}
                        </Text>
                      ) : null}
                    </Stack>
                  ) : (
                    <>
                      <Text size="sm">{item.descricao}</Text>
                      {item.nomeUsuario ? (
                        <Text size="xs" c="dimmed" mt={4}>
                          {item.nomeUsuario}
                        </Text>
                      ) : null}
                    </>
                  )}
                </Table.Td>
              </Table.Tr>
            ))
          )}
        </Table.Tbody>
      </Table>

      <ConciliacaoModalPreviewConteudoMockadoPecaJuridica
        opened={Boolean(pecaSelecionadaParaPreview)}
        onClose={() => setPecaSelecionadaParaPreview(null)}
        tituloModal={
          pecaSelecionadaParaPreview?.labelBotaoPeca
            ? `Peça: ${pecaSelecionadaParaPreview.labelBotaoPeca}`
            : 'Visualizar peça'
        }
      />

      <Modal
        opened={Boolean(atendimentoSelecionadoParaPreview)}
        onClose={() => setAtendimentoSelecionadoParaPreview(null)}
        title={
          atendimentoSelecionadoParaPreview?.labelBotaoAtendimento || 'Detalhe do atendimento'
        }
        size="md"
        centered
      >
        {atendimentoSelecionadoParaPreview ? (
          <Stack gap="sm">
            <Text size="sm">
              <Text span fw={700}>
                Assistido:{' '}
              </Text>
              {atendimentoSelecionadoParaPreview.assistido}
            </Text>
            <Text size="sm">
              <Text span fw={700}>
                Providência:{' '}
              </Text>
              {atendimentoSelecionadoParaPreview.providencia}
            </Text>
            {atendimentoSelecionadoParaPreview.tarefa ? (
              <Text size="sm">
                <Text span fw={700}>
                  Tarefa:{' '}
                </Text>
                {atendimentoSelecionadoParaPreview.tarefa}
              </Text>
            ) : null}
            <Text size="sm">{atendimentoSelecionadoParaPreview.descricao}</Text>
            {atendimentoSelecionadoParaPreview.nomeUsuario ? (
              <Text size="xs" c="dimmed">
                Registrado por {atendimentoSelecionadoParaPreview.nomeUsuario}
              </Text>
            ) : null}
          </Stack>
        ) : null}
      </Modal>
    </Paper>
  );
}
