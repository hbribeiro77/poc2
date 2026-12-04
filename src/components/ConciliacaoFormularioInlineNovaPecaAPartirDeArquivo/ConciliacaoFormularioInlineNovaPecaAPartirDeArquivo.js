'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ActionIcon,
  Box,
  Button,
  Checkbox,
  FileInput,
  Group,
  Radio,
  Select,
  Stack,
  Table,
  Text,
  Textarea,
  TextInput,
  CloseButton,
  Paper,
  Divider,
} from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { Dropzone, MIME_TYPES } from '@mantine/dropzone';
import { IconFile, IconTrash, IconUpload, IconX } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';

const COR_ACENTO_PECAS_POC = 'teal.8';

const OPCOES_DEFENSOR = ['TESTE DEFENSOR', 'Humberto Borges Ribeiro'];
const OPCOES_DEFENSORIA = [
  'CENTRO DE REFERÊNCIA EM MEDIAÇÃO E CONCILIAÇÃO',
  'Câmara de Conciliação — Conciliar Público',
];

const OPCOES_AREA = [
  'Cível',
  'Família',
  'JECível / Turmas recursais cíveis',
  'Fazenda pública',
  'Tutelas coletivas',
  'Criminal',
  'Procedimento administrativo',
];

const OPCOES_TIPO_PECA = [
  'Petição inicial',
  'Contestação',
  'Réplica',
  'Memoriais',
  'Ofício',
  'Termo de entendimento',
];

const TEMAS_POR_AREA = {
  Família: ['Família'],
  Cível: ['Cível geral', 'Superendividamento', 'Saúde', 'Moradia', 'Educação'],
};

const OPCOES_POTENCIAL_COLETIVO = [
  { value: 'nenhum', label: 'Nenhum' },
  { value: 'potencial', label: 'Potencial' },
  { value: 'coletivo', label: 'Coletivo' },
];

const OPCOES_RESULTADO_TERMO_PARTE = [
  { value: 'aceito', label: 'Aceito' },
  { value: 'recusado', label: 'Recusado' },
];

function ehContatoParteAdversaNaPasta(contato) {
  const relacao = (contato?.relacao || '').toLowerCase();
  if ((contato?.relacao || '') === 'Assistido Principal') return false;
  return (
    relacao.includes('parte adversa') ||
    relacao.includes('credor') ||
    relacao.includes('adversa')
  );
}

function montaLinhasPartesAdversasIniciaisDoTermo(contatosDaPasta) {
  return (contatosDaPasta || []).filter(ehContatoParteAdversaNaPasta).map((contato) => ({
    idContato: contato.id,
    nome: contato.nome,
    resultado: null,
    valorOriginalDivida: '',
    valorAcordo: '',
  }));
}

/**
 * Formulário inline (PoC) para cadastrar peça a partir de arquivo —
 * espelha o fluxo do Portal, com visual alinhado à pasta Conciliação V2.
 */
export default function ConciliacaoFormularioInlineNovaPecaAPartirDeArquivo({
  contatosDaPasta = [],
  processoPadrao = '',
  onCancelar,
  onSalvarMock,
  /** Visual modal Portal (V3): sem Paper externo; dropzone de arquivo. */
  embutidoEmModalPortal = false,
}) {
  const hoje = useMemo(() => new Date(), []);
  const requerentesIniciais = useMemo(() => {
    const principais = (contatosDaPasta || [])
      .filter((c) => (c.relacao || '').toLowerCase().includes('assistido'))
      .map((c) => c.nome);
    if (principais.length > 0) return principais;
    if (contatosDaPasta?.[0]?.nome) return [contatosDaPasta[0].nome];
    return ['HUMBERTO BORGES RIBEIRO (TESTE AUTOMATIZADO)'];
  }, [contatosDaPasta]);

  const [dataPeca, setDataPeca] = useState(hoje);
  const [defensor, setDefensor] = useState(OPCOES_DEFENSOR[0]);
  const [defensoria, setDefensoria] = useState(OPCOES_DEFENSORIA[0]);
  const [area, setArea] = useState('Cível');
  const [tipo, setTipo] = useState(null);
  const [tema, setTema] = useState(null);
  const [tentouSalvar, setTentouSalvar] = useState(false);
  const [potencialColetivo, setPotencialColetivo] = useState('nenhum');
  const [processo, setProcesso] = useState(processoPadrao || '');
  const [requerentes, setRequerentes] = useState(requerentesIniciais);
  const [juizoDestino, setJuizoDestino] = useState(null);
  const [observacao, setObservacao] = useState('');
  const [necessitaUrgencia, setNecessitaUrgencia] = useState(false);
  const [arquivo, setArquivo] = useState(null);
  const [linhasPartesAdversasTermo, setLinhasPartesAdversasTermo] = useState(() =>
    montaLinhasPartesAdversasIniciaisDoTermo(contatosDaPasta)
  );

  const ehTermoDeEntendimento = tipo === 'Termo de entendimento';
  const temasDisponiveisParaArea = TEMAS_POR_AREA[area] || [];
  const mostraCampoTema = ehTermoDeEntendimento && temasDisponiveisParaArea.length > 0;
  const ehTemaSuperendividamento = ehTermoDeEntendimento && tema === 'Superendividamento';

  useEffect(() => {
    const temasDaArea = TEMAS_POR_AREA[area] || [];
    if (temasDaArea.length === 1) {
      setTema(temasDaArea[0]);
      return;
    }
    if (tema && !temasDaArea.includes(tema)) {
      setTema(null);
    }
  }, [area, tema]);

  useEffect(() => {
    if (!ehTemaSuperendividamento) return;
    setLinhasPartesAdversasTermo(montaLinhasPartesAdversasIniciaisDoTermo(contatosDaPasta));
  }, [ehTemaSuperendividamento, contatosDaPasta]);

  const tipoInvalido = tentouSalvar && !tipo;
  const temaInvalido = tentouSalvar && mostraCampoTema && !tema;
  const partesComErroValorAceito = ehTemaSuperendividamento
    ? linhasPartesAdversasTermo.filter(
        (linha) =>
          linha.resultado === 'aceito' &&
          (!(linha.valorOriginalDivida || '').trim() || !(linha.valorAcordo || '').trim())
      )
    : [];
  const partesSemResultado =
    tentouSalvar && ehTemaSuperendividamento
      ? linhasPartesAdversasTermo.filter((linha) => !linha.resultado)
      : [];

  const removerRequerente = (nome) => {
    setRequerentes((prev) => prev.filter((r) => r !== nome));
  };

  const atualizarLinhaParteAdversa = (idContato, patch) => {
    setLinhasPartesAdversasTermo((prev) =>
      prev.map((linha) => (linha.idContato === idContato ? { ...linha, ...patch } : linha))
    );
  };

  const removerLinhaParteAdversa = (idContato) => {
    setLinhasPartesAdversasTermo((prev) => prev.filter((linha) => linha.idContato !== idContato));
  };

  const handleMudancaArea = (novaArea) => {
    const areaEscolhida = novaArea || 'Cível';
    setArea(areaEscolhida);
    const temas = TEMAS_POR_AREA[areaEscolhida] || [];
    if (temas.length === 1) setTema(temas[0]);
    else setTema(null);
  };

  const handleMudancaTipo = (novoTipo) => {
    setTipo(novoTipo);
    if (novoTipo !== 'Termo de entendimento') {
      setTema(null);
    } else {
      const temas = TEMAS_POR_AREA[area] || [];
      if (temas.length === 1) setTema(temas[0]);
    }
  };

  const handleSalvar = () => {
    setTentouSalvar(true);
    if (!tipo) return;
    if (mostraCampoTema && !tema) return;
    if (ehTemaSuperendividamento) {
      const semResultado = linhasPartesAdversasTermo.some((linha) => !linha.resultado);
      const aceitoSemValores = linhasPartesAdversasTermo.some(
        (linha) =>
          linha.resultado === 'aceito' &&
          (!(linha.valorOriginalDivida || '').trim() || !(linha.valorAcordo || '').trim())
      );
      if (semResultado || aceitoSemValores) return;
    }

    const payloadMock = {
      dataPeca,
      defensor,
      defensoria,
      area,
      tipo,
      tema: ehTermoDeEntendimento ? tema : null,
      potencialColetivo,
      processo,
      requerentes,
      juizoDestino,
      observacao,
      necessitaUrgencia,
      nomeArquivo: arquivo?.name || null,
      partesAdversasTermoSuperendividamento: ehTemaSuperendividamento
        ? linhasPartesAdversasTermo
        : null,
    };
    onSalvarMock?.(payloadMock);
    notifications.show({
      title: 'Peça registrada (mock)',
      message: arquivo?.name
        ? `“${tipo}” a partir de “${arquivo.name}” — PoC, sem persistência real.`
        : `“${tipo}” salva sem arquivo — PoC.`,
      color: 'teal',
    });
  };

  const corpoFormulario = (
      <Stack gap="sm">
        <DatePickerInput
          label="Data"
          value={dataPeca}
          onChange={setDataPeca}
          valueFormat="DD/MM/YYYY"
          clearable={false}
        />

        <Select
          label="Defensor"
          data={OPCOES_DEFENSOR}
          value={defensor}
          onChange={(v) => setDefensor(v || OPCOES_DEFENSOR[0])}
          searchable
          required={embutidoEmModalPortal}
        />

        <Select
          label="Defensoria"
          data={OPCOES_DEFENSORIA}
          value={defensoria}
          onChange={(v) => setDefensoria(v || OPCOES_DEFENSORIA[0])}
          searchable
          required={embutidoEmModalPortal}
        />

        {embutidoEmModalPortal && (
          <TextInput
            label="Processo da pasta"
            placeholder="Número do processo (opcional na PoC)"
            value={processo}
            onChange={(e) => setProcesso(e.currentTarget.value)}
          />
        )}

        <Select
          label="Área"
          data={OPCOES_AREA}
          value={area}
          onChange={handleMudancaArea}
          searchable
          required={embutidoEmModalPortal}
          placeholder={embutidoEmModalPortal ? 'Selecione a área' : undefined}
        />

        <Select
          label="Tipo"
          placeholder={embutidoEmModalPortal ? 'Selecione...' : 'Selecione...'}
          data={OPCOES_TIPO_PECA}
          value={tipo}
          onChange={handleMudancaTipo}
          searchable
          clearable
          required
          error={tipoInvalido ? 'Preenchimento obrigatório' : undefined}
        />

        {ehTermoDeEntendimento && (mostraCampoTema || ehTemaSuperendividamento) && (
          <Paper withBorder p="sm" radius="md" bg="white">
            <Text size="xs" fw={600} c="dimmed" mb="xs" tt="uppercase">
              Dados do termo
            </Text>

            {mostraCampoTema &&
              (temasDisponiveisParaArea.length === 1 ? (
                <Group gap="xs" mb={ehTemaSuperendividamento ? 'sm' : 0}>
                  <Text size="sm" fw={500} w={70}>
                    Tema
                  </Text>
                  <Text size="sm">{tema}</Text>
                </Group>
              ) : (
                <Select
                  label="Tema"
                  placeholder="Selecione..."
                  data={temasDisponiveisParaArea}
                  value={tema}
                  onChange={setTema}
                  searchable
                  clearable
                  required
                  size="sm"
                  mb={ehTemaSuperendividamento ? 'sm' : 0}
                  error={temaInvalido ? 'Preenchimento obrigatório' : undefined}
                />
              ))}

            {ehTemaSuperendividamento && (
              <Box>
                <Text size="xs" c="dimmed" mb={6}>
                  Partes adversas: resultado por credor. Valores só se aceito. Lixeira remove da lista.
                </Text>
                {linhasPartesAdversasTermo.length === 0 ? (
                  <Text size="sm" c="dimmed">
                    Nenhuma parte adversa na lista.
                  </Text>
                ) : (
                  <Table.ScrollContainer minWidth={560}>
                    <Table
                      horizontalSpacing="xs"
                      verticalSpacing={4}
                      withTableBorder
                      withColumnBorders
                      striped
                      highlightOnHover
                    >
                      <Table.Thead>
                        <Table.Tr>
                          <Table.Th>Parte</Table.Th>
                          <Table.Th style={{ width: 130 }}>Resultado</Table.Th>
                          <Table.Th>Dívida original</Table.Th>
                          <Table.Th>Valor do acordo</Table.Th>
                          <Table.Th style={{ width: 40 }} />
                        </Table.Tr>
                      </Table.Thead>
                      <Table.Tbody>
                        {linhasPartesAdversasTermo.map((linha) => {
                          const aceito = linha.resultado === 'aceito';
                          const aceitoSemValores =
                            tentouSalvar &&
                            aceito &&
                            (!(linha.valorOriginalDivida || '').trim() ||
                              !(linha.valorAcordo || '').trim());
                          const semResultado = tentouSalvar && !linha.resultado;
                          return (
                            <Table.Tr key={linha.idContato}>
                              <Table.Td>
                                <Text size="sm" fw={500} lineClamp={2}>
                                  {linha.nome}
                                </Text>
                              </Table.Td>
                              <Table.Td>
                                <Select
                                  placeholder="…"
                                  data={OPCOES_RESULTADO_TERMO_PARTE}
                                  value={linha.resultado}
                                  onChange={(v) =>
                                    atualizarLinhaParteAdversa(linha.idContato, {
                                      resultado: v,
                                      ...(v !== 'aceito'
                                        ? { valorOriginalDivida: '', valorAcordo: '' }
                                        : {}),
                                    })
                                  }
                                  size="xs"
                                  error={semResultado ? true : undefined}
                                />
                              </Table.Td>
                              <Table.Td>
                                <TextInput
                                  placeholder={aceito ? 'R$ …' : '—'}
                                  value={linha.valorOriginalDivida}
                                  disabled={!aceito}
                                  size="xs"
                                  onChange={(e) =>
                                    atualizarLinhaParteAdversa(linha.idContato, {
                                      valorOriginalDivida: e.currentTarget.value,
                                    })
                                  }
                                  error={
                                    aceitoSemValores && !(linha.valorOriginalDivida || '').trim()
                                      ? true
                                      : undefined
                                  }
                                />
                              </Table.Td>
                              <Table.Td>
                                <TextInput
                                  placeholder={aceito ? 'R$ …' : '—'}
                                  value={linha.valorAcordo}
                                  disabled={!aceito}
                                  size="xs"
                                  onChange={(e) =>
                                    atualizarLinhaParteAdversa(linha.idContato, {
                                      valorAcordo: e.currentTarget.value,
                                    })
                                  }
                                  error={
                                    aceitoSemValores && !(linha.valorAcordo || '').trim()
                                      ? true
                                      : undefined
                                  }
                                />
                              </Table.Td>
                              <Table.Td>
                                <ActionIcon
                                  variant="subtle"
                                  color="red"
                                  size="sm"
                                  aria-label={`Remover ${linha.nome} da lista`}
                                  onClick={() => removerLinhaParteAdversa(linha.idContato)}
                                >
                                  <IconTrash size={14} />
                                </ActionIcon>
                              </Table.Td>
                            </Table.Tr>
                          );
                        })}
                      </Table.Tbody>
                    </Table>
                  </Table.ScrollContainer>
                )}
                {tentouSalvar &&
                  (partesSemResultado.length > 0 || partesComErroValorAceito.length > 0) && (
                    <Text size="xs" c="red" mt={6}>
                      Complete resultado e valores (se aceito) de cada parte restante.
                    </Text>
                  )}
              </Box>
            )}
          </Paper>
        )}

        {!embutidoEmModalPortal && (
          <Radio.Group
            label="Potencial Coletivo"
            value={potencialColetivo}
            onChange={setPotencialColetivo}
          >
            <Group mt={6} gap="md">
              {OPCOES_POTENCIAL_COLETIVO.map((op) => (
                <Radio key={op.value} value={op.value} label={op.label} />
              ))}
            </Group>
          </Radio.Group>
        )}

        {!embutidoEmModalPortal && (
          <TextInput
            label="Processo"
            placeholder="Número do processo (opcional na PoC)"
            value={processo}
            onChange={(e) => setProcesso(e.currentTarget.value)}
          />
        )}

        <Box>
          <Text size="sm" fw={500} mb={6}>
            Requerentes{embutidoEmModalPortal ? ' *' : ''}
          </Text>
          <Group gap="xs">
            {requerentes.map((nome) => (
              <Group
                key={nome}
                gap={4}
                px="sm"
                py={4}
                style={{
                  background: 'var(--mantine-color-teal-1)',
                  borderRadius: 16,
                  border: '1px solid var(--mantine-color-teal-3)',
                }}
              >
                <Text size="xs">{nome}</Text>
                <CloseButton size="xs" onClick={() => removerRequerente(nome)} aria-label={`Remover ${nome}`} />
              </Group>
            ))}
            {requerentes.length === 0 && (
              <Text size="xs" c="dimmed">
                Nenhum requerente
              </Text>
            )}
          </Group>
        </Box>

        <Select
          label="Juízo de Destino"
          placeholder="Selecione..."
          data={[
            'Juízo da 1ª Vara Cível',
            'Juízo da 2ª Vara de Família',
            'Câmara de Conciliação — Conciliar Público',
            'Foro de Canela',
          ]}
          value={juizoDestino}
          onChange={setJuizoDestino}
          searchable
          clearable
        />

        <Textarea
          label="Observação"
          placeholder=""
          value={observacao}
          onChange={(e) => setObservacao(e.currentTarget.value)}
          minRows={3}
          autosize
        />

        <Checkbox
          label="Necessita urgência na aprovação pelo(a) Defensor(a)"
          checked={necessitaUrgencia}
          onChange={(e) => setNecessitaUrgencia(e.currentTarget.checked)}
        />

        {embutidoEmModalPortal ? (
          <Box>
            <Text size="sm" fw={500} mb={6}>
              Arquivo *
            </Text>
            <Dropzone
              onDrop={(files) => setArquivo(files[0] || null)}
              maxSize={10 * 1024 ** 2}
              accept={[
                MIME_TYPES.doc,
                MIME_TYPES.docx,
                'application/vnd.oasis.opendocument.text',
              ]}
              multiple={false}
            >
              <Group justify="center" gap="xl" mih={100} style={{ pointerEvents: 'none' }}>
                <Dropzone.Accept>
                  <IconUpload size={32} stroke={1.5} />
                </Dropzone.Accept>
                <Dropzone.Reject>
                  <IconX size={32} stroke={1.5} />
                </Dropzone.Reject>
                <Dropzone.Idle>
                  <IconFile size={32} stroke={1.5} color="var(--mantine-color-dimmed)" />
                </Dropzone.Idle>
                <Box>
                  <Text size="sm" inline>
                    {arquivo?.name || 'Arraste o arquivo aqui ou clique para selecionar'}
                  </Text>
                  <Text size="xs" c="dimmed" inline mt={4}>
                    DOC, DOCX ou ODT (máx. 10MB)
                  </Text>
                </Box>
              </Group>
            </Dropzone>
          </Box>
        ) : (
          <FileInput
            label="Arquivo"
            placeholder="Nenhum arquivo escolhido"
            leftSection={<IconUpload size={16} />}
            value={arquivo}
            onChange={setArquivo}
            clearable
          />
        )}
      </Stack>
  );

  const rodapeBotoes = (
      <>
      <Divider my="md" />
      <Group justify="flex-end" gap="sm">
        <Button variant="default" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button color={COR_ACENTO_PECAS_POC} onClick={handleSalvar}>
          Salvar
        </Button>
      </Group>
      </>
  );

  if (embutidoEmModalPortal) {
    return (
      <Box>
        {corpoFormulario}
        {rodapeBotoes}
      </Box>
    );
  }

  return (
    <Paper withBorder p="md" radius="md" mt="md" bg="gray.0">
      <Text size="sm" fw={600} mb="md" c="dimmed">
        Nova peça a partir de arquivo
      </Text>
      {corpoFormulario}
      {rodapeBotoes}
    </Paper>
  );
}
