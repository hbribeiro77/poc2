'use client';

import React, { useMemo, useState } from 'react';
import {
  Paper,
  Group,
  Title,
  ThemeIcon,
  Table,
  Text,
  Button,
  Badge,
  Modal,
  Stack,
  Select,
  Textarea,
  TextInput,
  ActionIcon,
  Tooltip,
  Menu,
} from '@mantine/core';
import {
  IconCalendarEvent,
  IconPlus,
  IconEye,
  IconPencil,
  IconTrash,
  IconChevronRight,
  IconChevronLeft,
  IconInfoCircle,
} from '@tabler/icons-react';
import {
  AUTOR_PADRAO_EVENTOS_PROCEDIMENTAIS_CAMARA_CONCILIAR,
  CATALOGO_TIPOS_EVENTO_PROCEDIMENTAL_CONCILIACAO,
  calculaEconomiaEstimadaTermoDeEntendimento,
  ehTipoEventoAvisoComDestinatarioNaPastaConciliacao,
  ehTipoEventoAvisoComunicacaoDiretaFrustradaConciliacao,
  ehTipoEventoTermoDeEntendimentoConciliacao,
  labelDoTipoEventoProcedimentalConciliacao,
  montaDadosSelectAgrupadoTiposEventoProcedimentalConciliacao,
  montaDescricaoAvisoComunicacaoDiretaConciliacao,
  montaDescricaoTermoDeEntendimentoConciliacao,
  OPCOES_RESULTADO_TERMO_DE_ENTENDIMENTO_CONCILIACAO,
} from '../../data/conciliacao-eventos-procedimentais-catalogo-e-mocks-iniciais';
import {
  CATALOGO_EVENTOS_PROJETO_PAREC,
  FAMILIAS_EVENTO_PROCEDIMENTAL_PAREC,
  FAMILIA_EVENTO_PROJETO_PAREC,
  ehTipoEventoProjetoParec,
  labelDaFamiliaEventoParec,
} from '../../data/parec-eventos-catalogo-familias-e-tipos';
import ParecModalLancamentoEventoProjetoParec from '../ParecModalLancamentoEventoProjetoParec/ParecModalLancamentoEventoProjetoParec';

function dataHojeBrasileiraDdMmYyyy() {
  const d = new Date();
  const dia = String(d.getDate()).padStart(2, '0');
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  return `${dia}/${mes}/${d.getFullYear()}`;
}

function tipoEstaNoCatalogoSelecionavel(tipoEvento) {
  return CATALOGO_TIPOS_EVENTO_PROCEDIMENTAL_CONCILIACAO.some((item) => item.value === tipoEvento);
}

function contatoEhParteAdversa(contato) {
  const relacao = (contato?.relacao || '').toLowerCase();
  if (contato?.relacao === 'Assistido Principal') return false;
  return (
    relacao.includes('parte adversa') ||
    relacao.includes('credor') ||
    relacao.includes('adversa')
  );
}

/**
 * Seção Eventos da PoC PAREC: lista + "Novo evento" em dois níveis
 * (família do evento → tipo) + modal novo/editar + ações.
 * Projeto PAREC usa modal próprio; as demais famílias usam o modal da Conciliação.
 */
export default function ParecSecaoEventosComEscolhaDeFamiliaEModalLancamento({
  eventos,
  onAdicionarEvento,
  onAtualizarEvento,
  onExcluirEvento,
  contatosDaPasta = [],
  processosDaPasta = [],
  desabilitarNovosLancamentosPorPastaArquivada = false,
}) {
  const [modalFormularioAberto, setModalFormularioAberto] = useState(false);
  const [eventoEmEdicao, setEventoEmEdicao] = useState(null);
  const [eventoParaExcluir, setEventoParaExcluir] = useState(null);

  const [menuNovoEventoAberto, setMenuNovoEventoAberto] = useState(false);
  /** 'familias' = primeiro nível; 'parec' = eventos do Projeto PAREC. */
  const [nivelMenuNovoEvento, setNivelMenuNovoEvento] = useState('familias');
  const [familiaEventoSelecionada, setFamiliaEventoSelecionada] = useState(null);
  const [modalParecAberto, setModalParecAberto] = useState(false);
  const [tipoEventoParecSelecionado, setTipoEventoParecSelecionado] = useState(null);
  const [eventoParecEmEdicao, setEventoParecEmEdicao] = useState(null);

  const [tipoEventoSelecionado, setTipoEventoSelecionado] = useState(
    CATALOGO_TIPOS_EVENTO_PROCEDIMENTAL_CONCILIACAO[0].value
  );
  const [dataEventoBr, setDataEventoBr] = useState(dataHojeBrasileiraDdMmYyyy());
  const [descricaoEvento, setDescricaoEvento] = useState('');
  const [quemFezProposta, setQuemFezProposta] = useState('');
  const [valorProposta, setValorProposta] = useState('');
  const [dividaOriginalDiscutida, setDividaOriginalDiscutida] = useState('');
  const [resultadoProposta, setResultadoProposta] = useState('aceita');
  const [pessoaContato, setPessoaContato] = useState('');

  const ehTermo = ehTipoEventoTermoDeEntendimentoConciliacao(tipoEventoSelecionado);
  const ehAvisoComDestinatario = ehTipoEventoAvisoComDestinatarioNaPastaConciliacao(tipoEventoSelecionado);
  const ehAvisoFrustrado = ehTipoEventoAvisoComunicacaoDiretaFrustradaConciliacao(tipoEventoSelecionado);
  const tipoEditavelNoSelect = tipoEstaNoCatalogoSelecionavel(tipoEventoSelecionado);
  const modoEdicao = Boolean(eventoEmEdicao);

  const opcoesPartesAdversas = useMemo(() => {
    const opcoes = (contatosDaPasta || [])
      .filter(contatoEhParteAdversa)
      .map((contato) => ({
        value: contato.nome,
        label: contato.nome,
      }));

    // Mantém valor já salvo no evento mesmo se não estiver mais na lista de contatos.
    if (
      quemFezProposta &&
      !opcoes.some((opcao) => opcao.value === quemFezProposta)
    ) {
      opcoes.push({ value: quemFezProposta, label: quemFezProposta });
    }

    return opcoes;
  }, [contatosDaPasta, quemFezProposta]);

  const opcoesPessoasDaPasta = useMemo(() => {
    const opcoes = (contatosDaPasta || []).map((contato) => ({
      value: contato.nome,
      label: contato.relacao
        ? `${contato.nome} (${contato.relacao === 'Assistido Principal' ? 'Assistido' : contato.relacao})`
        : contato.nome,
    }));

    if (pessoaContato && !opcoes.some((opcao) => opcao.value === pessoaContato)) {
      opcoes.push({ value: pessoaContato, label: pessoaContato });
    }

    return opcoes;
  }, [contatosDaPasta, pessoaContato]);

  const economiaPreview =
    ehTermo && resultadoProposta === 'aceita'
      ? calculaEconomiaEstimadaTermoDeEntendimento({
          dividaOriginalDiscutida,
          valorProposta,
          resultadoProposta,
        })
      : null;

  const resetarFormulario = () => {
    setTipoEventoSelecionado(CATALOGO_TIPOS_EVENTO_PROCEDIMENTAL_CONCILIACAO[0].value);
    setDataEventoBr(dataHojeBrasileiraDdMmYyyy());
    setDescricaoEvento('');
    setQuemFezProposta('');
    setValorProposta('');
    setDividaOriginalDiscutida('');
    setResultadoProposta('aceita');
    setPessoaContato('');
    setEventoEmEdicao(null);
  };

  const preencherFormularioComEvento = (evento) => {
    setEventoEmEdicao(evento);
    setTipoEventoSelecionado(
      evento.tipoEvento || CATALOGO_TIPOS_EVENTO_PROCEDIMENTAL_CONCILIACAO[0].value
    );
    setDataEventoBr(evento.data || dataHojeBrasileiraDdMmYyyy());
    // Termo / aviso com destinatário: descrição remontada pelos campos.
    if (
      ehTipoEventoTermoDeEntendimentoConciliacao(evento.tipoEvento) ||
      ehTipoEventoAvisoComDestinatarioNaPastaConciliacao(evento.tipoEvento)
    ) {
      setDescricaoEvento('');
    } else {
      setDescricaoEvento(evento.descricao || '');
    }
    setQuemFezProposta(evento.quemFezProposta || '');
    setValorProposta(evento.valorProposta || '');
    setDividaOriginalDiscutida(evento.dividaOriginalDiscutida || '');
    setResultadoProposta(evento.resultadoProposta || 'aceita');
    setPessoaContato(evento.pessoaContato || '');
  };

  const fecharMenuNovoEvento = () => {
    setMenuNovoEventoAberto(false);
    setNivelMenuNovoEvento('familias');
  };

  /** Famílias que não são PAREC abrem o modal da Conciliação (catálogo atual). */
  const abrirModalNovoEventoDaFamilia = (familia) => {
    if (desabilitarNovosLancamentosPorPastaArquivada) return;
    fecharMenuNovoEvento();
    resetarFormulario();
    setFamiliaEventoSelecionada(familia);
    setModalFormularioAberto(true);
  };

  const abrirModalNovoEventoParec = (tipoEvento) => {
    if (desabilitarNovosLancamentosPorPastaArquivada) return;
    fecharMenuNovoEvento();
    setEventoParecEmEdicao(null);
    setTipoEventoParecSelecionado(tipoEvento);
    setModalParecAberto(true);
  };

  const fecharModalParec = () => {
    setModalParecAberto(false);
    setEventoParecEmEdicao(null);
    setTipoEventoParecSelecionado(null);
  };

  const salvarEventoParec = (payload) => {
    if (eventoParecEmEdicao) {
      onAtualizarEvento?.(payload);
    } else {
      onAdicionarEvento?.(payload);
    }
    fecharModalParec();
  };

  const abrirModalEditarEvento = (evento) => {
    if (desabilitarNovosLancamentosPorPastaArquivada) return;
    if (ehTipoEventoProjetoParec(evento.tipoEvento)) {
      setEventoParecEmEdicao(evento);
      setTipoEventoParecSelecionado(evento.tipoEvento);
      setModalParecAberto(true);
      return;
    }
    preencherFormularioComEvento(evento);
    setFamiliaEventoSelecionada(evento.familia || null);
    setModalFormularioAberto(true);
  };

  const fecharModalFormulario = () => {
    setModalFormularioAberto(false);
    resetarFormulario();
    setFamiliaEventoSelecionada(null);
  };

  const montarPayloadEvento = (idExistente) => {
    if (ehTermo) {
      if (!quemFezProposta.trim() || !valorProposta.trim() || !resultadoProposta) return null;
      const economia = calculaEconomiaEstimadaTermoDeEntendimento({
        dividaOriginalDiscutida,
        valorProposta,
        resultadoProposta,
      });
      return {
        id: idExistente || `evt-${Date.now()}`,
        kind: 'evento',
        familia: familiaEventoSelecionada || undefined,
        tipoEvento: 'termo_de_entendimento',
        data: dataEventoBr.trim(),
        quemFezProposta: quemFezProposta.trim(),
        valorProposta: valorProposta.trim(),
        dividaOriginalDiscutida: dividaOriginalDiscutida.trim() || null,
        resultadoProposta,
        economiaEstimada: economia?.valorFormatado || null,
        descricao: montaDescricaoTermoDeEntendimentoConciliacao({
          quemFezProposta,
          valorProposta,
          dividaOriginalDiscutida,
          resultadoProposta,
          observacaoAdicional: descricaoEvento,
        }),
        autor: eventoEmEdicao?.autor || AUTOR_PADRAO_EVENTOS_PROCEDIMENTAIS_CAMARA_CONCILIAR,
        geradoPorArquivamento: eventoEmEdicao?.geradoPorArquivamento,
      };
    }

    if (ehAvisoComDestinatario) {
      if (!pessoaContato.trim()) return null;
      return {
        id: idExistente || `evt-${Date.now()}`,
        kind: 'evento',
        familia: familiaEventoSelecionada || undefined,
        tipoEvento: tipoEventoSelecionado,
        data: dataEventoBr.trim(),
        pessoaContato: pessoaContato.trim(),
        descricao: montaDescricaoAvisoComunicacaoDiretaConciliacao({
          pessoaContato,
          frustrada: ehAvisoFrustrado,
          observacaoAdicional: descricaoEvento,
        }),
        autor: eventoEmEdicao?.autor || AUTOR_PADRAO_EVENTOS_PROCEDIMENTAIS_CAMARA_CONCILIAR,
        geradoPorArquivamento: eventoEmEdicao?.geradoPorArquivamento,
      };
    }

    return {
      id: idExistente || `evt-${Date.now()}`,
      kind: 'evento',
      familia: familiaEventoSelecionada || undefined,
      tipoEvento: tipoEventoSelecionado,
      data: dataEventoBr.trim(),
      descricao:
        descricaoEvento.trim() ||
        `${labelDoTipoEventoProcedimentalConciliacao(tipoEventoSelecionado)} (sem descrição adicional).`,
      autor: eventoEmEdicao?.autor || AUTOR_PADRAO_EVENTOS_PROCEDIMENTAIS_CAMARA_CONCILIAR,
      geradoPorArquivamento: eventoEmEdicao?.geradoPorArquivamento,
    };
  };

  const confirmarSalvarEvento = () => {
    if (!tipoEventoSelecionado || !dataEventoBr.trim()) return;

    if (modoEdicao) {
      const payload = montarPayloadEvento(eventoEmEdicao.id);
      if (!payload) return;
      onAtualizarEvento?.(payload);
      fecharModalFormulario();
      return;
    }

    const payload = montarPayloadEvento();
    if (!payload) return;
    onAdicionarEvento?.(payload);
    fecharModalFormulario();
  };

  const confirmarExclusaoEvento = () => {
    if (!eventoParaExcluir) return;
    onExcluirEvento?.(eventoParaExcluir.id);
    setEventoParaExcluir(null);
  };

  const podeSalvar = ehTermo
    ? Boolean(quemFezProposta.trim() && valorProposta.trim() && resultadoProposta && dataEventoBr.trim())
    : ehAvisoComDestinatario
      ? Boolean(pessoaContato.trim() && dataEventoBr.trim())
      : Boolean(tipoEventoSelecionado && dataEventoBr.trim());

  const listaOrdenada = [...(eventos || [])].sort((a, b) => {
    const [da, ma, aa] = String(a.data || '').split('/');
    const [db, mb, ab] = String(b.data || '').split('/');
    return new Date(Number(ab), Number(mb) - 1, Number(db)) - new Date(Number(aa), Number(ma) - 1, Number(da));
  });

  return (
    <Paper withBorder p="md" radius="md" mt="md">
      <Group justify="space-between" mb="md">
        <Group gap="sm">
          <ThemeIcon variant="light" size="lg" color="violet">
            <IconCalendarEvent size={20} />
          </ThemeIcon>
          <div>
            <Title order={4}>Eventos procedimentais</Title>
            <Text size="xs" c="dimmed">
              Atos de rotina (ofícios, sessões, intimações). Não contam como atendimento.
            </Text>
          </div>
        </Group>
        <Menu
          opened={menuNovoEventoAberto}
          onChange={(aberto) => {
            setMenuNovoEventoAberto(aberto);
            if (!aberto) setNivelMenuNovoEvento('familias');
          }}
          position="bottom-end"
          width={360}
          shadow="md"
          closeOnItemClick={false}
          disabled={desabilitarNovosLancamentosPorPastaArquivada}
        >
          <Menu.Target>
            <Button
              color="violet"
              leftSection={<IconPlus size={16} />}
              disabled={desabilitarNovosLancamentosPorPastaArquivada}
              title={
                desabilitarNovosLancamentosPorPastaArquivada
                  ? 'Pasta arquivada — novos eventos desabilitados'
                  : 'Novo evento'
              }
            >
              Novo evento
            </Button>
          </Menu.Target>
          <Menu.Dropdown>
            {nivelMenuNovoEvento === 'familias' ? (
              <>
                <Menu.Label>Família do evento</Menu.Label>
                {FAMILIAS_EVENTO_PROCEDIMENTAL_PAREC.map((familia) =>
                  familia.value === FAMILIA_EVENTO_PROJETO_PAREC ? (
                    <Menu.Item
                      key={familia.value}
                      rightSection={<IconChevronRight size={14} />}
                      onClick={() => setNivelMenuNovoEvento('parec')}
                    >
                      {familia.label}
                    </Menu.Item>
                  ) : (
                    <Menu.Item
                      key={familia.value}
                      onClick={() => abrirModalNovoEventoDaFamilia(familia.value)}
                    >
                      {familia.label}
                    </Menu.Item>
                  )
                )}
              </>
            ) : (
              <>
                <Menu.Item
                  leftSection={<IconChevronLeft size={14} />}
                  c="dimmed"
                  onClick={() => setNivelMenuNovoEvento('familias')}
                >
                  Voltar
                </Menu.Item>
                <Menu.Divider />
                <Menu.Label>Projeto PAREC</Menu.Label>
                {CATALOGO_EVENTOS_PROJETO_PAREC.map((item) => (
                  <Menu.Item
                    key={item.value}
                    onClick={() => abrirModalNovoEventoParec(item.value)}
                    rightSection={
                      <Tooltip
                        label={
                          <>
                            <Text size="xs" fw={700}>
                              {item.etiqueta}
                            </Text>
                            <Text size="xs">{item.situacao}</Text>
                          </>
                        }
                        multiline
                        w={260}
                        withArrow
                        position="right"
                      >
                        <span style={{ display: 'inline-flex' }} aria-label={item.situacao}>
                          <IconInfoCircle size={16} color="var(--mantine-color-gray-6)" />
                        </span>
                      </Tooltip>
                    }
                  >
                    {item.label}
                  </Menu.Item>
                ))}
              </>
            )}
          </Menu.Dropdown>
        </Menu>
      </Group>

      <Table striped highlightOnHover withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th style={{ width: 110 }}>Data</Table.Th>
            <Table.Th style={{ width: 180 }}>Tipo</Table.Th>
            <Table.Th>Descrição</Table.Th>
            <Table.Th style={{ width: 180 }}>Autor</Table.Th>
            <Table.Th style={{ width: 120 }} ta="center">
              Ações
            </Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {listaOrdenada.length === 0 ? (
            <Table.Tr>
              <Table.Td colSpan={5}>
                <Text c="dimmed" size="sm" ta="center" py="md">
                  Nenhum evento lançado.
                </Text>
              </Table.Td>
            </Table.Tr>
          ) : (
            listaOrdenada.map((evento) => (
              <Table.Tr key={evento.id}>
                <Table.Td>{evento.data}</Table.Td>
                <Table.Td>
                  <Badge
                    color={ehTipoEventoProjetoParec(evento.tipoEvento) ? 'indigo' : 'violet'}
                    variant="light"
                  >
                    {labelDoTipoEventoProcedimentalConciliacao(evento.tipoEvento)}
                  </Badge>
                  {evento.familia && !ehTipoEventoProjetoParec(evento.tipoEvento) ? (
                    <Text size="xs" c="dimmed" mt={2}>
                      {labelDaFamiliaEventoParec(evento.familia)}
                    </Text>
                  ) : null}
                </Table.Td>
                <Table.Td>
                  <Text size="sm">{evento.descricao}</Text>
                </Table.Td>
                <Table.Td>
                  <Text size="sm" c="dimmed">
                    {evento.autor || '—'}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Group gap={4} justify="center" wrap="nowrap">
                    <Tooltip label="Visualizar (em breve)" withArrow>
                      <ActionIcon variant="subtle" color="gray" aria-label="Visualizar evento">
                        <IconEye size={16} />
                      </ActionIcon>
                    </Tooltip>
                    <Tooltip
                      label={
                        desabilitarNovosLancamentosPorPastaArquivada
                          ? 'Pasta arquivada — edição desabilitada'
                          : 'Editar evento'
                      }
                      withArrow
                    >
                      <ActionIcon
                        variant="subtle"
                        color="gray"
                        aria-label="Editar evento"
                        onClick={() => abrirModalEditarEvento(evento)}
                        disabled={desabilitarNovosLancamentosPorPastaArquivada}
                      >
                        <IconPencil size={16} />
                      </ActionIcon>
                    </Tooltip>
                    <Tooltip
                      label={
                        desabilitarNovosLancamentosPorPastaArquivada
                          ? 'Pasta arquivada — exclusão desabilitada'
                          : 'Excluir evento'
                      }
                      withArrow
                    >
                      <ActionIcon
                        variant="subtle"
                        color="red"
                        aria-label="Excluir evento"
                        onClick={() => setEventoParaExcluir(evento)}
                        disabled={desabilitarNovosLancamentosPorPastaArquivada}
                      >
                        <IconTrash size={16} />
                      </ActionIcon>
                    </Tooltip>
                  </Group>
                </Table.Td>
              </Table.Tr>
            ))
          )}
        </Table.Tbody>
      </Table>

      <Modal
        opened={modalFormularioAberto}
        onClose={fecharModalFormulario}
        title={
          (modoEdicao ? 'Editar evento procedimental' : 'Novo evento procedimental') +
          (familiaEventoSelecionada ? ` — ${labelDaFamiliaEventoParec(familiaEventoSelecionada)}` : '')
        }
        centered
      >
        <Stack gap="md">
          {tipoEditavelNoSelect ? (
            <Select
              label="Tipo do evento"
              data={montaDadosSelectAgrupadoTiposEventoProcedimentalConciliacao()}
              value={tipoEventoSelecionado}
              onChange={(v) =>
                setTipoEventoSelecionado(v || CATALOGO_TIPOS_EVENTO_PROCEDIMENTAL_CONCILIACAO[0].value)
              }
              allowDeselect={false}
              searchable
              nothingFoundMessage="Nenhum tipo encontrado"
              disabled={modoEdicao && eventoEmEdicao?.geradoPorArquivamento}
            />
          ) : (
            <TextInput
              label="Tipo do evento"
              value={labelDoTipoEventoProcedimentalConciliacao(tipoEventoSelecionado)}
              readOnly
            />
          )}
          <TextInput
            label="Data (DD/MM/AAAA)"
            placeholder="20/06/2026"
            value={dataEventoBr}
            onChange={(e) => setDataEventoBr(e.currentTarget.value)}
          />

          {ehTermo ? (
            <>
              <Select
                label="Quem fez a proposta"
                placeholder={
                  opcoesPartesAdversas.length > 0
                    ? 'Selecione a parte adversa'
                    : 'Nenhuma parte adversa cadastrada na pasta'
                }
                data={opcoesPartesAdversas}
                value={quemFezProposta || null}
                onChange={(v) => setQuemFezProposta(v || '')}
                searchable
                nothingFoundMessage="Nenhuma parte adversa encontrada"
                withAsterisk
                disabled={opcoesPartesAdversas.length === 0}
              />
              <TextInput
                label="Dívida original discutida"
                placeholder="Ex.: R$ 9.000,00"
                value={dividaOriginalDiscutida}
                onChange={(e) => setDividaOriginalDiscutida(e.currentTarget.value)}
                description="Usada para calcular a economia estimada quando a proposta for aceita."
              />
              <TextInput
                label="Valor da proposta"
                placeholder="Ex.: R$ 5.000,00"
                value={valorProposta}
                onChange={(e) => setValorProposta(e.currentTarget.value)}
                withAsterisk
              />
              <Select
                label="Proposta aceita?"
                data={OPCOES_RESULTADO_TERMO_DE_ENTENDIMENTO_CONCILIACAO}
                value={resultadoProposta}
                onChange={(v) => setResultadoProposta(v || 'aceita')}
                allowDeselect={false}
                withAsterisk
              />
              {economiaPreview ? (
                <Text size="sm" c="teal.7" fw={600}>
                  Economia estimada: {economiaPreview.valorFormatado}
                </Text>
              ) : null}
              <Textarea
                label="Observação adicional (opcional)"
                placeholder="Detalhes complementares…"
                minRows={2}
                value={descricaoEvento}
                onChange={(e) => setDescricaoEvento(e.currentTarget.value)}
                description={
                  modoEdicao
                    ? 'Ao salvar, a descrição principal será remontada com proposta, dívida e economia.'
                    : undefined
                }
              />
            </>
          ) : ehAvisoComDestinatario ? (
            <>
              <Select
                label={
                  ehAvisoFrustrado
                    ? 'Pessoa da pasta com quem a comunicação foi tentada'
                    : 'Pessoa da pasta destinatária do aviso'
                }
                placeholder={
                  opcoesPessoasDaPasta.length > 0
                    ? 'Selecione a pessoa'
                    : 'Nenhuma pessoa cadastrada na pasta'
                }
                data={opcoesPessoasDaPasta}
                value={pessoaContato || null}
                onChange={(v) => setPessoaContato(v || '')}
                searchable
                nothingFoundMessage="Nenhuma pessoa encontrada"
                withAsterisk
                disabled={opcoesPessoasDaPasta.length === 0}
              />
              <Textarea
                label="Observação adicional (opcional)"
                placeholder={
                  ehAvisoFrustrado
                    ? 'Ex.: Não atendeu / caixa postal…'
                    : 'Ex.: Informado data e horário da sessão…'
                }
                minRows={2}
                value={descricaoEvento}
                onChange={(e) => setDescricaoEvento(e.currentTarget.value)}
              />
            </>
          ) : (
            <Textarea
              label="Descrição"
              placeholder="Detalhes do evento…"
              minRows={3}
              value={descricaoEvento}
              onChange={(e) => setDescricaoEvento(e.currentTarget.value)}
            />
          )}

          <Group justify="flex-end">
            <Button variant="default" onClick={fecharModalFormulario}>
              Cancelar
            </Button>
            <Button color="violet" onClick={confirmarSalvarEvento} disabled={!podeSalvar}>
              {modoEdicao ? 'Salvar alterações' : 'Lançar evento'}
            </Button>
          </Group>
        </Stack>
      </Modal>

      <ParecModalLancamentoEventoProjetoParec
        opened={modalParecAberto}
        onClose={fecharModalParec}
        tipoEvento={tipoEventoParecSelecionado}
        eventoEmEdicao={eventoParecEmEdicao}
        processosDaPasta={processosDaPasta}
        onSalvar={salvarEventoParec}
      />

      <Modal
        opened={Boolean(eventoParaExcluir)}
        onClose={() => setEventoParaExcluir(null)}
        title="Excluir evento"
        centered
        size="sm"
      >
        <Stack gap="md">
          <Text size="sm">
            Confirma a exclusão do evento{' '}
            <Text span fw={700}>
              {eventoParaExcluir
                ? labelDoTipoEventoProcedimentalConciliacao(eventoParaExcluir.tipoEvento)
                : ''}
            </Text>{' '}
            de {eventoParaExcluir?.data}?
          </Text>
          <Group justify="flex-end">
            <Button variant="default" onClick={() => setEventoParaExcluir(null)}>
              Cancelar
            </Button>
            <Button color="red" onClick={confirmarExclusaoEvento}>
              Excluir
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Paper>
  );
}
