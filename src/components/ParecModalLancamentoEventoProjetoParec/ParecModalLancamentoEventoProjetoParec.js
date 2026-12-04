'use client';

import React, { useEffect, useState } from 'react';
import {
  Modal,
  Stack,
  Grid,
  Select,
  Textarea,
  Group,
  Button,
  Paper,
  Badge,
  Text,
} from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { IconCalendar, IconDeviceFloppy } from '@tabler/icons-react';
import {
  FAMILIA_EVENTO_PROJETO_PAREC,
  OPCOES_DEFENSOR_MOCK_PAREC,
  OPCOES_DEFENSORIA_MOCK_PAREC,
  eventoDoCatalogoProjetoParec,
  montaDescricaoEventoProjetoParec,
} from '../../data/parec-eventos-catalogo-familias-e-tipos';

function converteDataBrasileiraParaDate(dataBr) {
  const [dia, mes, ano] = String(dataBr || '').split('/').map(Number);
  if (!dia || !mes || !ano) return new Date();
  return new Date(ano, mes - 1, dia);
}

function converteDateParaDataBrasileira(date) {
  if (!date) return '';
  const d = new Date(date);
  const dia = String(d.getDate()).padStart(2, '0');
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  return `${dia}/${mes}/${d.getFullYear()}`;
}

/**
 * Modal de lançamento de evento do Projeto PAREC (estilo do modal "Nova observação"
 * do sistema, com Defensor e Defensoria como no "Novo atendimento").
 */
export default function ParecModalLancamentoEventoProjetoParec({
  opened,
  onClose,
  tipoEvento,
  eventoEmEdicao = null,
  processosDaPasta = [],
  onSalvar,
}) {
  const [data, setData] = useState(new Date());
  const [defensor, setDefensor] = useState(OPCOES_DEFENSOR_MOCK_PAREC[0]);
  const [defensoria, setDefensoria] = useState(OPCOES_DEFENSORIA_MOCK_PAREC[0]);
  const [processo, setProcesso] = useState(null);
  const [observacao, setObservacao] = useState('');

  const itemCatalogo = eventoDoCatalogoProjetoParec(tipoEvento);
  const modoEdicao = Boolean(eventoEmEdicao);

  useEffect(() => {
    if (!opened) return;
    if (eventoEmEdicao) {
      setData(converteDataBrasileiraParaDate(eventoEmEdicao.data));
      setDefensor(eventoEmEdicao.defensor || OPCOES_DEFENSOR_MOCK_PAREC[0]);
      setDefensoria(eventoEmEdicao.defensoria || OPCOES_DEFENSORIA_MOCK_PAREC[0]);
      setProcesso(eventoEmEdicao.processo || null);
      setObservacao(eventoEmEdicao.observacao || '');
    } else {
      setData(new Date());
      setDefensor(OPCOES_DEFENSOR_MOCK_PAREC[0]);
      setDefensoria(OPCOES_DEFENSORIA_MOCK_PAREC[0]);
      setProcesso(null);
      setObservacao('');
    }
  }, [opened, eventoEmEdicao]);

  const podeSalvar = Boolean(itemCatalogo && data && defensor && defensoria && processo);

  const salvar = () => {
    if (!podeSalvar) return;
    onSalvar?.({
      id: eventoEmEdicao?.id || `evt-${Date.now()}`,
      kind: 'evento',
      familia: FAMILIA_EVENTO_PROJETO_PAREC,
      tipoEvento,
      data: converteDateParaDataBrasileira(data),
      defensor,
      defensoria,
      processo,
      observacao: observacao.trim(),
      descricao: montaDescricaoEventoProjetoParec({ tipoEvento, processo, observacao }),
      autor: defensor,
    });
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={modoEdicao ? 'Editar evento PAREC' : 'Novo evento PAREC'}
      centered
      size="lg"
      radius="md"
      styles={{
        header: { backgroundColor: '#3b4048', color: 'white', paddingBlock: 18 },
        title: { fontSize: 20, fontWeight: 500 },
        close: { color: 'white' },
        body: { backgroundColor: '#f6f7f9', paddingTop: 20 },
        content: { backgroundColor: '#f6f7f9' },
      }}
    >
      <Stack gap="md">
        {itemCatalogo ? (
          <Paper withBorder radius="md" p="sm" bg="white">
            <Group gap="sm" wrap="nowrap" align="flex-start">
              <Badge color="indigo" variant="light" style={{ flexShrink: 0 }}>
                {itemCatalogo.etiqueta}
              </Badge>
              <Text size="sm" c="dimmed">
                {itemCatalogo.situacao}
              </Text>
            </Group>
          </Paper>
        ) : null}

        <Grid gutter="md">
          <Grid.Col span={{ base: 12, sm: 4 }}>
            <DatePickerInput
              label="Data"
              withAsterisk
              value={data}
              onChange={setData}
              valueFormat="DD/MM/YYYY"
              rightSection={<IconCalendar size={18} />}
              rightSectionPointerEvents="none"
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 4 }}>
            <Select
              label="Defensor"
              withAsterisk
              data={OPCOES_DEFENSOR_MOCK_PAREC}
              value={defensor}
              onChange={(v) => setDefensor(v || '')}
              allowDeselect={false}
              searchable
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 4 }}>
            <Select
              label="Defensoria"
              withAsterisk
              data={OPCOES_DEFENSORIA_MOCK_PAREC}
              value={defensoria}
              onChange={(v) => setDefensoria(v || '')}
              allowDeselect={false}
              searchable
              comboboxProps={{ width: 420, position: 'bottom-end' }}
            />
          </Grid.Col>
        </Grid>

        <Select
          label="Processo"
          withAsterisk
          placeholder="Escolha o processo"
          data={processosDaPasta}
          value={processo}
          onChange={setProcesso}
          nothingFoundMessage="Nenhum processo vinculado à pasta"
        />

        <Textarea
          label="Observação"
          description="Opcional"
          minRows={5}
          autosize
          value={observacao}
          onChange={(e) => setObservacao(e.currentTarget.value)}
        />

        <Group justify="flex-end" gap="sm">
          <Button color="dark.4" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            color="blue"
            leftSection={<IconDeviceFloppy size={16} />}
            onClick={salvar}
            disabled={!podeSalvar}
          >
            Salvar
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
