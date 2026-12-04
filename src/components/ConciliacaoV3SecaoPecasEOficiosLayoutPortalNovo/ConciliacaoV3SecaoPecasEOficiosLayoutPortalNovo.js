'use client';

import React, { useState } from 'react';
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Group,
  Menu,
  Modal,
  Pagination,
  Paper,
  Select,
  Table,
  Text,
  ThemeIcon,
  Tooltip,
} from '@mantine/core';
import {
  IconDownload,
  IconEdit,
  IconEye,
  IconFileText,
  IconFiles,
  IconInfoCircle,
  IconLayoutList,
  IconLayoutGrid,
  IconPlus,
  IconSettings,
  IconStar,
  IconUpload,
  IconFileTypePdf,
} from '@tabler/icons-react';
import ConciliacaoFormularioInlineNovaPecaAPartirDeArquivo from '../ConciliacaoFormularioInlineNovaPecaAPartirDeArquivo/ConciliacaoFormularioInlineNovaPecaAPartirDeArquivo';

const COR_VERDE_CABECALHO_PECAS = '#1f6b4a';

/**
 * Seção Peças e ofícios no visual do Portal — só Conciliação V3.
 * Dados da lista vêm da PoC (prop pecas); formulário “a partir de arquivo” em modal.
 */
export default function ConciliacaoV3SecaoPecasEOficiosLayoutPortalNovo({
  pecas = [],
  contatosDaPasta = [],
  processoPadrao = '',
  onSalvarNovaPecaAPartirDeArquivoMock,
}) {
  const [modalArquivoAberto, setModalArquivoAberto] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [itensPorPagina, setItensPorPagina] = useState('10');

  const porPagina = Number(itensPorPagina) || 10;
  const totalPaginas = Math.max(1, Math.ceil((pecas.length || 0) / porPagina));
  const pecasPagina = pecas.slice((pagina - 1) * porPagina, pagina * porPagina);

  return (
    <Paper withBorder radius="md" style={{ overflow: 'hidden' }} mt="sm">
      <Box
        px="md"
        py="sm"
        style={{
          background: COR_VERDE_CABECALHO_PECAS,
          color: '#fff',
        }}
      >
        <Group justify="space-between" wrap="wrap">
          <Group gap="sm">
            <ThemeIcon variant="transparent" color="white" size="md">
              <IconFileText size={20} />
            </ThemeIcon>
            <Text fw={700} c="white">
              Peças e ofícios
            </Text>
          </Group>
          <Group gap="xs">
            <Button
              size="xs"
              variant="filled"
              color="teal.9"
              leftSection={<IconSettings size={14} />}
              styles={{ root: { background: 'rgba(0,0,0,0.2)' } }}
            >
              Configurações de exibição
            </Button>
            <ActionIcon variant="subtle" color="gray.0" aria-label="Vista lista">
              <IconLayoutList size={18} />
            </ActionIcon>
            <ActionIcon variant="subtle" color="gray.0" aria-label="Vista grade">
              <IconLayoutGrid size={18} />
            </ActionIcon>
            <Menu shadow="md" width={300} position="bottom-end">
              <Menu.Target>
                <Button
                  size="xs"
                  color="teal.9"
                  rightSection={<IconPlus size={14} />}
                  styles={{ root: { background: 'rgba(0,0,0,0.25)' } }}
                >
                  Nova Peça
                </Button>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Item leftSection={<IconFileText size={14} />}>
                  Usando Editor Online ou LibreOffice
                </Menu.Item>
                <Menu.Item
                  leftSection={<IconUpload size={14} />}
                  onClick={() => setModalArquivoAberto(true)}
                >
                  A partir de arquivo
                </Menu.Item>
                <Menu.Item leftSection={<IconEdit size={14} />}>
                  Usando o assistente de criação de peça
                </Menu.Item>
                <Menu.Item leftSection={<IconEdit size={14} />}>Com edição integrada</Menu.Item>
                <Menu.Item leftSection={<IconStar size={14} />}>A partir de favorita</Menu.Item>
                <Menu.Item leftSection={<IconFiles size={14} />}>A partir do banco de peças</Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Group>
      </Box>

      <Box px="md" py="sm" bg="white">
        {pecas.length === 0 ? (
          <Text size="sm" c="dimmed" py="lg" ta="center">
            Ainda não há peças para esta pasta.
          </Text>
        ) : (
          <Table.ScrollContainer minWidth={900}>
            <Table horizontalSpacing="sm" verticalSpacing="sm" highlightOnHover>
              <Table.Thead>
                <Table.Tr bg="gray.1">
                  <Table.Th>Data</Table.Th>
                  <Table.Th>Situação</Table.Th>
                  <Table.Th>Tipo</Table.Th>
                  <Table.Th>Processo</Table.Th>
                  <Table.Th>Observação</Table.Th>
                  <Table.Th>Defensoria</Table.Th>
                  <Table.Th>Ações</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {pecasPagina.map((peca) => (
                  <Table.Tr key={peca.id}>
                    <Table.Td>
                      <Text size="sm">{peca.data || peca.dataCriacao || '—'}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Group gap={4}>
                        {(peca.situacoes || ['APROVADA']).map((sit) => (
                          <Badge
                            key={sit}
                            size="sm"
                            color={String(sit).toUpperCase().includes('PROTOCOL') ? 'blue' : 'green'}
                            variant="filled"
                          >
                            {sit}
                          </Badge>
                        ))}
                      </Group>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm">{peca.tipo || peca.titulo || '—'}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm">{peca.processo || processoPadrao || '—'}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm" c="dimmed">
                        {peca.observacao || '—'}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm">{peca.defensoria || '—'}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Group gap={4} wrap="nowrap">
                        <Tooltip label="Ações">
                          <ActionIcon variant="subtle" size="sm" color="gray">
                            <IconPlus size={14} />
                          </ActionIcon>
                        </Tooltip>
                        <ActionIcon variant="subtle" size="sm" color="red">
                          <IconFileTypePdf size={14} />
                        </ActionIcon>
                        <ActionIcon variant="subtle" size="sm" color="gray">
                          <IconInfoCircle size={14} />
                        </ActionIcon>
                        <ActionIcon variant="subtle" size="sm" color="gray">
                          <IconEye size={14} />
                        </ActionIcon>
                        <ActionIcon variant="subtle" size="sm" color="gray">
                          <IconDownload size={14} />
                        </ActionIcon>
                        <ActionIcon variant="subtle" size="sm" color="yellow">
                          <IconStar size={14} />
                        </ActionIcon>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}

        <Group justify="space-between" mt="md">
          <Pagination total={totalPaginas} value={pagina} onChange={setPagina} size="sm" />
          <Group gap="xs">
            <Text size="xs" c="dimmed">
              Itens por página
            </Text>
            <Select
              data={['5', '10', '20']}
              value={itensPorPagina}
              onChange={(v) => {
                setItensPorPagina(v || '10');
                setPagina(1);
              }}
              w={70}
              size="xs"
              allowDeselect={false}
            />
          </Group>
        </Group>
      </Box>

      <Modal
        opened={modalArquivoAberto}
        onClose={() => setModalArquivoAberto(false)}
        title={
          <Group gap="xs">
            <IconUpload size={18} />
            <Text fw={700} c="white">
              Nova peça a partir de arquivo
            </Text>
          </Group>
        }
        size="lg"
        centered
        styles={{
          header: { backgroundColor: '#2c2e33' },
          title: { color: '#fff', width: '100%' },
          close: { color: '#fff' },
          body: { paddingTop: 16 },
        }}
      >
        <ConciliacaoFormularioInlineNovaPecaAPartirDeArquivo
          contatosDaPasta={contatosDaPasta}
          processoPadrao={processoPadrao}
          embutidoEmModalPortal
          onCancelar={() => setModalArquivoAberto(false)}
          onSalvarMock={(payload) => {
            onSalvarNovaPecaAPartirDeArquivoMock?.(payload);
            setModalArquivoAberto(false);
          }}
        />
      </Modal>
    </Paper>
  );
}
