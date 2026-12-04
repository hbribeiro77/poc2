'use client';

import React from 'react';
import {
  ActionIcon,
  Box,
  Button,
  Divider,
  Group,
  Paper,
  Radio,
  Table,
  Text,
  ThemeIcon,
  Tooltip,
} from '@mantine/core';
import { IconScale, IconSearch, IconTrash } from '@tabler/icons-react';

const COR_AZUL_CABECALHO_PROCESSOS = '#1c7ed6';
const COR_CABECALHO_TABELA = '#dee1e6';
const COR_LINHA_PRINCIPAL = '#e9f6ec';

/**
 * Seção Processos no visual do Portal — PoC PAREC.
 * Agrupa por grau; a linha do processo principal fica destacada em verde.
 */
export default function ParecSecaoProcessosLayoutPortalNovo({
  processos = [],
  onDefinirPrincipal,
  onExcluirProcesso,
  desabilitarAlteracoes = false,
}) {
  const grupos = processos.reduce((acc, processo) => {
    const grau = processo.grau || '1º Grau';
    if (!acc.has(grau)) acc.set(grau, []);
    acc.get(grau).push(processo);
    return acc;
  }, new Map());

  const estiloTh = { backgroundColor: COR_CABECALHO_TABELA, fontWeight: 700, color: '#3b4048' };
  const estiloColunaAcoes = { borderLeft: '4px solid white' };

  return (
    <Paper withBorder radius="md" style={{ overflow: 'hidden' }} mt="sm" bg="#f6f7f9">
      <Box px="md" py="sm" style={{ background: COR_AZUL_CABECALHO_PROCESSOS }}>
        <Group justify="space-between" wrap="wrap">
          <Group gap="sm">
            <ThemeIcon radius="xl" size="lg" color="blue.8">
              <IconScale size={18} />
            </ThemeIcon>
            <Text fw={700} c="white" size="xl">
              Processos
            </Text>
          </Group>
          <Tooltip label="Em breve" withArrow>
            <Button
              variant="outline"
              color="white"
              size="sm"
              style={{ color: 'white', borderColor: 'white', backgroundColor: COR_AZUL_CABECALHO_PROCESSOS }}
              disabled={desabilitarAlteracoes}
            >
              Novo Processo
            </Button>
          </Tooltip>
        </Group>
      </Box>

      <Box p="md">
        {processos.length === 0 ? (
          <Text c="dimmed" size="sm" ta="center" py="md">
            Nenhum processo vinculado à pasta.
          </Text>
        ) : (
          [...grupos.entries()].map(([grau, itens]) => (
            <Box key={grau} mb="md">
              <Divider
                my="sm"
                color="blue.6"
                labelPosition="left"
                label={
                  <Text fw={600} c="blue.7" size="md">
                    {grau}
                  </Text>
                }
              />
              <Table verticalSpacing="md" horizontalSpacing="md">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th style={estiloTh}>Tipo Processo</Table.Th>
                    <Table.Th style={estiloTh}>Número Processo</Table.Th>
                    <Table.Th style={estiloTh}>Classe</Table.Th>
                    <Table.Th style={estiloTh}>Comarca</Table.Th>
                    <Table.Th style={estiloTh}>Órgão Julgador</Table.Th>
                    <Table.Th style={{ ...estiloTh, width: 100 }} ta="center">
                      Principal
                    </Table.Th>
                    <Table.Th style={{ ...estiloTh, ...estiloColunaAcoes, width: 110 }}>Ações</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {itens.map((processo) => (
                    <Table.Tr
                      key={processo.numero}
                      style={{ backgroundColor: processo.principal ? COR_LINHA_PRINCIPAL : 'white' }}
                    >
                      <Table.Td>{processo.tipoProcesso || ''}</Table.Td>
                      <Table.Td>
                        <Text size="sm" fw={500} style={{ whiteSpace: 'nowrap' }}>
                          {processo.numero}
                        </Text>
                      </Table.Td>
                      <Table.Td>{processo.classe}</Table.Td>
                      <Table.Td>{processo.comarca}</Table.Td>
                      <Table.Td>{processo.orgaoJulgador}</Table.Td>
                      <Table.Td>
                        <Group justify="center">
                          <Radio
                            checked={Boolean(processo.principal)}
                            onChange={() => onDefinirPrincipal?.(processo.numero)}
                            disabled={desabilitarAlteracoes}
                            aria-label={`Definir ${processo.numero} como principal`}
                          />
                        </Group>
                      </Table.Td>
                      <Table.Td style={estiloColunaAcoes}>
                        <Group gap={6} wrap="nowrap">
                          <Tooltip label="Consultar processo (em breve)" withArrow>
                            <ActionIcon variant="light" color="gray" aria-label="Consultar processo">
                              <IconSearch size={18} />
                            </ActionIcon>
                          </Tooltip>
                          <Tooltip label="Desvincular processo" withArrow>
                            <ActionIcon
                              variant="light"
                              color="gray"
                              aria-label="Desvincular processo"
                              onClick={() => onExcluirProcesso?.(processo.numero)}
                              disabled={desabilitarAlteracoes}
                            >
                              <IconTrash size={18} />
                            </ActionIcon>
                          </Tooltip>
                        </Group>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Box>
          ))
        )}
      </Box>
    </Paper>
  );
}
