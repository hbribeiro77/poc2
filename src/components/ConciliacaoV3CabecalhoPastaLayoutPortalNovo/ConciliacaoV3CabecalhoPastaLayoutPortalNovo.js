'use client';

import React, { useEffect, useState } from 'react';
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  CopyButton,
  Grid,
  Group,
  Paper,
  Select,
  Stack,
  Text,
  Textarea,
  ThemeIcon,
  Title,
  Tooltip,
  UnstyledButton,
} from '@mantine/core';
import {
  IconArchive,
  IconArchiveOff,
  IconClipboardText,
  IconCopy,
  IconFileText,
  IconFolder,
  IconLayoutDashboard,
  IconListTree,
  IconMessageChatbot,
  IconMessageCircle,
  IconPlus,
  IconScale,
  IconSettings,
  IconTrash,
  IconUser,
  IconCalendarEvent,
  IconChecklist,
  IconFile,
} from '@tabler/icons-react';

const COR_VERDE_PORTAL = '#1f6b4a';
/** Proporções alinhadas ao Portal (`DpeNavCardCompact` / notasSlot ~14.5rem). */
/** Um pouco menor que o Portal (14.5rem) para caber ao lado do menu fake sem esticá-lo. */
const LARGURA_CARD_NAV_REM = '12.5rem';
const ALTURA_CARD_NAV_PX = 56;
const GAP_NAV_PX = 8;

function CampoDadoComCopia({ rotulo, valor }) {
  const texto = valor || '—';
  return (
    <Group
      gap={0}
      wrap="nowrap"
      align="stretch"
      style={{
        border: '1px solid var(--mantine-color-gray-3)',
        borderRadius: 6,
        overflow: 'hidden',
        background: '#fff',
      }}
    >
      <Text
        size="xs"
        fw={600}
        c="dimmed"
        style={{
          minWidth: 100,
          background: 'var(--mantine-color-gray-1)',
          padding: '6px 8px',
          borderRight: '1px solid var(--mantine-color-gray-3)',
        }}
      >
        {rotulo}
      </Text>
      <Group gap={4} wrap="nowrap" style={{ flex: 1, padding: '4px 6px' }} justify="space-between">
        <Text size="xs" style={{ flex: 1 }} lineClamp={2}>
          {texto}
        </Text>
        <CopyButton value={String(texto)}>
          {({ copied, copy }) => (
            <Tooltip label={copied ? 'Copiado' : 'Copiar'} withArrow>
              <ActionIcon size="xs" variant="subtle" color="gray" onClick={copy} aria-label={`Copiar ${rotulo}`}>
                <IconCopy size={12} />
              </ActionIcon>
            </Tooltip>
          )}
        </CopyButton>
      </Group>
    </Group>
  );
}

/**
 * Espelha o `DpeNavCardCompact` do Portal: largura fixa 14.5rem, altura compacta,
 * ícone filled circular + label 0.8125rem fw 700, chip de contagem no canto.
 */
function CartaoNavegacaoSecaoPasta({
  titulo,
  icon: Icon,
  corAcento,
  corTint,
  corOutline,
  count,
  isActive,
  onClick,
}) {
  return (
    <UnstyledButton
      onClick={onClick}
      style={{
        width: LARGURA_CARD_NAV_REM,
        minWidth: LARGURA_CARD_NAV_REM,
        maxWidth: LARGURA_CARD_NAV_REM,
        height: ALTURA_CARD_NAV_PX,
        padding: '8px 10px',
        border: isActive ? `2px solid ${corAcento}` : `1px solid ${corOutline}`,
        borderRadius: 8,
        background: isActive ? corTint : '#fff',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        boxSizing: 'border-box',
      }}
    >
      {count != null && count !== '' && (
        <Box
          style={{
            position: 'absolute',
            top: -6,
            right: -4,
            background: isActive ? corAcento : corTint,
            color: isActive ? '#fff' : corAcento,
            border: `1px solid ${corOutline}`,
            borderRadius: 999,
            padding: '0 6px',
            fontSize: 11,
            fontWeight: 700,
            lineHeight: '18px',
            zIndex: 1,
          }}
        >
          {count}
        </Box>
      )}
      <ThemeIcon
        size={28}
        radius="xl"
        variant="filled"
        style={{ background: corAcento, color: '#fff', flexShrink: 0 }}
      >
        <Icon size={16} />
      </ThemeIcon>
      <Text
        fw={700}
        style={{
          fontSize: '0.8125rem',
          lineHeight: 1.15,
          color: isActive ? corAcento : undefined,
          paddingRight: count != null ? 12 : 0,
        }}
        lineClamp={2}
      >
        {titulo}
      </Text>
    </UnstyledButton>
  );
}

/**
 * Cabeçalho da pasta no visual do Portal novo — só Conciliação V3.
 * Mantém dados/contagens da PoC; não altera V1/V2.
 */
export default function ConciliacaoV3CabecalhoPastaLayoutPortalNovo({
  pastaData,
  activeSection,
  onSectionSelect,
  onOpenArchiveModal,
  onOpenReactivateConfirmModal,
  onSaveDadosPasta,
  numeroPastaExibicao = '58148128',
  /** Seções que a própria página renderiza (não mostra o placeholder delas aqui). */
  secoesRenderizadasPelaPagina = [],
}) {
  const isAtiva = pastaData?.status === 'Ativa';
  const [editedArea, setEditedArea] = useState(pastaData?.area || '');
  const [editedAssunto, setEditedAssunto] = useState(pastaData?.assunto || '');
  const [editedDescricao, setEditedDescricao] = useState(pastaData?.descricao || '');

  useEffect(() => {
    if (!pastaData) return;
    setEditedArea(pastaData.area || '');
    setEditedAssunto(pastaData.assunto || '');
    setEditedDescricao(pastaData.descricao || '');
  }, [pastaData]);

  if (!pastaData) return null;

  const contatos = pastaData.contatos || [];
  const counts = pastaData.counts || {};

  /* Ordem DOM = Portal (grid column-major, 2 fileiras): Visão Geral primeiro; Eventos após Observações. */
  const secoesNavegacao = [
    {
      id: 'visaoGeral',
      titulo: 'Visão Geral',
      icon: IconLayoutDashboard,
      corAcento: '#0b7285',
      corTint: '#e3fafc',
      corOutline: '#99e9f2',
    },
    {
      id: 'assistidos',
      titulo: 'Pessoas',
      icon: IconUser,
      corAcento: '#1864ab',
      corTint: '#e7f5ff',
      corOutline: '#a5d8ff',
      count: contatos.length ? `${contatos.length}` : undefined,
    },
    {
      id: 'atendimentos',
      titulo: 'Atendimentos',
      icon: IconMessageChatbot,
      corAcento: '#2b8a3e',
      corTint: '#ebfbee',
      corOutline: '#b2f2bb',
      count:
        counts.atendimentos != null
          ? `${counts.atendimentos} de ${counts.atendimentos}`
          : undefined,
    },
    {
      id: 'pecas',
      titulo: 'Peças e ofícios',
      icon: IconFileText,
      corAcento: '#e67700',
      corTint: '#fff4e6',
      corOutline: '#ffd8a8',
      count: `${counts.pecas ?? 0} de ${Math.max(counts.pecas ?? 0, 1)}`,
    },
    {
      id: 'documentos',
      titulo: 'Documentos',
      icon: IconFile,
      corAcento: '#0c8599',
      corTint: '#e3fafc',
      corOutline: '#99e9f2',
      count: counts.documentos ?? 0,
    },
    {
      id: 'observacoes',
      titulo: 'Observações',
      icon: IconMessageCircle,
      corAcento: '#7950f2',
      corTint: '#f3f0ff',
      corOutline: '#d0bfff',
      count: counts.observacoes ?? 0,
    },
    {
      id: 'eventos',
      titulo: 'Eventos',
      icon: IconCalendarEvent,
      corAcento: '#9c36b5',
      corTint: '#f8f0fc',
      corOutline: '#eebefa',
      count: counts.eventos ?? 0,
    },
    {
      id: 'tarefas',
      titulo: 'Tarefas',
      icon: IconChecklist,
      corAcento: '#5c7cfa',
      corTint: '#edf2ff',
      corOutline: '#bac8ff',
      count: '0 de 0',
    },
    {
      id: 'processos',
      titulo: 'Processos',
      icon: IconScale,
      corAcento: '#c92a2a',
      corTint: '#fff5f5',
      corOutline: '#ffc9c9',
    },
    {
      id: 'dadosPasta',
      titulo: 'Dados da pasta',
      icon: IconClipboardText,
      corAcento: '#1c7ed6',
      corTint: '#e7f5ff',
      corOutline: '#a5d8ff',
    },
  ];

  const tituloSecaoAtiva =
    activeSection === 'notas'
      ? 'Notas'
      : secoesNavegacao.find((s) => s.id === activeSection)?.titulo;

  return (
    <Stack gap="md" mb="md">
      <Group justify="space-between" align="center">
        <Group gap="sm">
          <ThemeIcon size={36} radius="md" color={COR_VERDE_PORTAL} variant="filled">
            <IconFolder size={20} />
          </ThemeIcon>
          <Title order={3}>Pasta - #{numeroPastaExibicao}</Title>
          <Badge color={isAtiva ? 'green' : 'gray'} variant="light">
            {pastaData.status}
          </Badge>
        </Group>
        <Group gap="xs">
          <Button variant="default" size="xs" leftSection={<IconSettings size={14} />}>
            Configurações
          </Button>
          <Button variant="default" size="xs" leftSection={<IconListTree size={14} />}>
            Árvore da pasta
          </Button>
          <Button variant="default" size="xs" leftSection={<IconPlus size={14} />}>
            Tarefa
          </Button>
          {isAtiva ? (
            <Tooltip label="Arquivar pasta">
              <ActionIcon variant="default" size="lg" onClick={onOpenArchiveModal} aria-label="Arquivar">
                <IconArchive size={18} />
              </ActionIcon>
            </Tooltip>
          ) : (
            <Tooltip label="Desarquivar pasta">
              <ActionIcon
                variant="default"
                size="lg"
                onClick={onOpenReactivateConfirmModal}
                aria-label="Desarquivar"
              >
                <IconArchiveOff size={18} />
              </ActionIcon>
            </Tooltip>
          )}
          <Button variant="default" size="xs" color="red" leftSection={<IconTrash size={14} />}>
            Excluir
          </Button>
        </Group>
      </Group>

      <Paper withBorder radius="md" p="md" bg="gray.0">
        <Grid gutter="md">
          <Grid.Col span={{ base: 12, md: 4 }}>
            <Text size="xs" fw={700} mb="xs" c="dimmed">
              Pessoas{' '}
              <Text span size="xs" c="dimmed">
                {contatos.length} de {contatos.length}
              </Text>
            </Text>
            <Stack gap="sm">
              {contatos.map((contato) => {
                const relacaoRaw = (contato.relacao || '').toLowerCase();
                const ehAssistido = (contato.relacao || '').includes('Assistido');
                const ehParteAdversa =
                  !ehAssistido &&
                  (relacaoRaw.includes('parte adversa') ||
                    relacaoRaw.includes('credor') ||
                    relacaoRaw.includes('adversa'));
                return (
                  <Group key={contato.id} gap="sm" wrap="nowrap">
                    <ThemeIcon
                      size={32}
                      radius="xl"
                      variant="light"
                      color={ehParteAdversa ? 'red' : 'teal'}
                    >
                      <IconUser size={16} />
                    </ThemeIcon>
                    <Box>
                      <Text size="sm" fw={600} c={ehParteAdversa ? 'red' : COR_VERDE_PORTAL}>
                        {contato.nome}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {ehAssistido ? 'Assistido' : ehParteAdversa ? 'Parte adversa' : contato.relacao}
                      </Text>
                    </Box>
                  </Group>
                );
              })}
            </Stack>
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 8 }}>
            <Text size="xs" fw={700} mb="xs" c="dimmed">
              Dados
            </Text>
            <Grid gutter="xs">
              <Grid.Col span={{ base: 12, sm: 6 }}>
                <Stack gap={6}>
                  <CampoDadoComCopia rotulo="Área" valor={pastaData.area} />
                  <CampoDadoComCopia rotulo="Assunto" valor={pastaData.assunto} />
                  <CampoDadoComCopia
                    rotulo="Descrição"
                    valor={pastaData.descricao || 'Não informada'}
                  />
                </Stack>
              </Grid.Col>
              <Grid.Col span={{ base: 12, sm: 6 }}>
                <Stack gap={6}>
                  <CampoDadoComCopia rotulo="Processo" valor={pastaData.processo} />
                  <CampoDadoComCopia rotulo="Comarca" valor={pastaData.comarca} />
                  <CampoDadoComCopia rotulo="Órgão Julgador" valor={pastaData.orgaoJulgador} />
                  <CampoDadoComCopia rotulo="Classe" valor={pastaData.classe} />
                </Stack>
              </Grid.Col>
            </Grid>
          </Grid.Col>
        </Grid>
      </Paper>

      {/* Um único grid: Notas à esquerda (row-span 2) + botões na mesma faixa, 2 fileiras. */}
      <Box
        style={{
          display: 'grid',
          gridTemplateRows: `${ALTURA_CARD_NAV_PX}px ${ALTURA_CARD_NAV_PX}px`,
          gridAutoFlow: 'column',
          gridAutoColumns: LARGURA_CARD_NAV_REM,
          gap: GAP_NAV_PX,
          width: 'max-content',
          maxWidth: '100%',
          overflowX: 'auto',
          paddingTop: 6,
          paddingRight: 4,
        }}
      >
        <Box
          role="button"
          tabIndex={0}
          aria-label="Notas"
          onClick={() => onSectionSelect?.('notas')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSectionSelect?.('notas');
            }
          }}
          style={{
            gridRow: 'span 2',
            width: LARGURA_CARD_NAV_REM,
            height: '100%',
            borderRadius: 8,
            background: '#fff9db',
            border:
              activeSection === 'notas' ? '2px solid #f59f00' : '1px solid #ffe066',
            padding: '4px 6px 6px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'stretch',
            boxSizing: 'border-box',
            cursor: 'pointer',
          }}
        >
          <Group justify="space-between" gap={4} wrap="nowrap" px={2} py={2}>
            <Group gap={4} wrap="nowrap">
              <IconFileText size={14} color="#e67700" />
              <Text fw={600} style={{ fontSize: '0.6875rem', color: '#e67700' }}>
                Notas
              </Text>
            </Group>
            <ActionIcon
              variant="transparent"
              size="xs"
              aria-label="Adicionar nota"
              onClick={(e) => {
                e.stopPropagation();
                onSectionSelect?.('notas');
              }}
              style={{ color: '#e67700' }}
            >
              <IconPlus size={13} />
            </ActionIcon>
          </Group>
          <Text
            style={{
              fontSize: '1.125rem',
              color: '#e67700',
              lineHeight: 1.25,
              paddingInline: 8,
              marginBottom: 4,
            }}
            lineClamp={2}
          >
            assistido ansioso
          </Text>
        </Box>

        {secoesNavegacao.map((secao) => (
          <CartaoNavegacaoSecaoPasta
            key={secao.id}
            titulo={secao.titulo}
            icon={secao.icon}
            corAcento={secao.corAcento}
            corTint={secao.corTint}
            corOutline={secao.corOutline}
            count={secao.count}
            isActive={activeSection === secao.id}
            onClick={() => onSectionSelect?.(secao.id)}
          />
        ))}
      </Box>

      {activeSection === 'dadosPasta' && (
        <Paper withBorder p="md" radius="md">
          <Group mb="md">
            <ThemeIcon variant="light" color="blue">
              <IconClipboardText size={18} />
            </ThemeIcon>
            <Title order={5}>Dados da pasta</Title>
          </Group>
          <Stack gap="sm">
            <Select
              label="Área"
              data={[
                'Cível',
                'Família',
                'DIREITO CIVIL / Obrigações / Superendividamento',
                pastaData.area,
              ].filter((v, i, a) => v && a.indexOf(v) === i)}
              value={editedArea}
              onChange={(v) => setEditedArea(v || '')}
              searchable
            />
            <Select
              label="Assunto CNJ"
              data={[pastaData.assunto, editedAssunto].filter((v, i, a) => v && a.indexOf(v) === i)}
              value={editedAssunto}
              onChange={(v) => setEditedAssunto(v || '')}
              searchable
            />
            <Textarea
              label="Descrição adicional"
              value={editedDescricao}
              onChange={(e) => setEditedDescricao(e.currentTarget.value)}
              minRows={3}
              autosize
            />
            <Group justify="flex-end">
              <Button
                color="teal"
                onClick={() =>
                  onSaveDadosPasta?.({
                    area: editedArea,
                    assunto: editedAssunto,
                    descricao: editedDescricao,
                  })
                }
              >
                Salvar
              </Button>
            </Group>
          </Stack>
        </Paper>
      )}

      {activeSection === 'assistidos' && (
        <Paper withBorder p="md" radius="md">
          <Text size="sm" c="dimmed">
            Lista de pessoas da pasta (PoC). Os contatos já aparecem no bloco Pessoas acima.
          </Text>
        </Paper>
      )}

      {!secoesRenderizadasPelaPagina.includes(activeSection) &&
        (activeSection === 'tarefas' ||
        activeSection === 'processos' ||
        activeSection === 'documentos' ||
        activeSection === 'observacoes' ||
        activeSection === 'notas') && (
        <Paper withBorder p="md" radius="md">
          <Text size="sm" c="dimmed">
            Seção “{tituloSecaoAtiva}” — placeholder na PoC V3.
          </Text>
        </Paper>
      )}
    </Stack>
  );
}
