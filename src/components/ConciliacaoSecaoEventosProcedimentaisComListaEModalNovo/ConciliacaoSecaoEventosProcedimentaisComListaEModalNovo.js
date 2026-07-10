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
} from '@mantine/core';
import {
  IconCalendarEvent,
  IconPlus,
  IconEye,
  IconPencil,
  IconTrash,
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
 * Seção Eventos da PoC Conciliação: lista + modal novo/editar + ações.
 */
export default function ConciliacaoSecaoEventosProcedimentaisComListaEModalNovo({
  eventos,
  onAdicionarEvento,
  onAtualizarEvento,
  onExcluirEvento,
  contatosDaPasta = [],
  desabilitarNovosLancamentosPorPastaArquivada = false,
}) {
  const [modalFormularioAberto, setModalFormularioAberto] = useState(false);
  const [eventoEmEdicao, setEventoEmEdicao] = useState(null);
  const [eventoParaExcluir, setEventoParaExcluir] = useState(null);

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

  const abrirModalNovoEvento = () => {
    if (desabilitarNovosLancamentosPorPastaArquivada) return;
    resetarFormulario();
    setModalFormularioAberto(true);
  };

  const abrirModalEditarEvento = (evento) => {
    if (desabilitarNovosLancamentosPorPastaArquivada) return;
    preencherFormularioComEvento(evento);
    setModalFormularioAberto(true);
  };

  const fecharModalFormulario = () => {
    setModalFormularioAberto(false);
    resetarFormulario();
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
        <Button
          color="violet"
          leftSection={<IconPlus size={16} />}
          onClick={abrirModalNovoEvento}
          disabled={desabilitarNovosLancamentosPorPastaArquivada}
          title={
            desabilitarNovosLancamentosPorPastaArquivada
              ? 'Pasta arquivada — novos eventos desabilitados'
              : 'Novo evento'
          }
        >
          Novo evento
        </Button>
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
                  <Badge color="violet" variant="light">
                    {labelDoTipoEventoProcedimentalConciliacao(evento.tipoEvento)}
                  </Badge>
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
        title={modoEdicao ? 'Editar evento procedimental' : 'Novo evento procedimental'}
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
