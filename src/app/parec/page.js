'use client';

import React, { useMemo, useState } from 'react';
import {
  Box,
  Flex,
  Image,
  Group,
  Text,
  useMantineTheme,
  ActionIcon,
  Tooltip,
  Affix,
  Alert,
  Paper,
} from '@mantine/core';
import { IconAlertCircle, IconPlus, IconArchive } from '@tabler/icons-react';
import Link from 'next/link';
import { notifications } from '@mantine/notifications';
import ModalConfirmacaoAssustadora from '../../components/ConfirmActionModal/ModalConfirmacaoAssustadora';
import ArchivePastaModal from '../../components/ArchivePastaModal/ArchivePastaModal';
import AtendimentosPastaTable from '../../components/AtendimentosPastaTable/AtendimentosPastaTable';
import AtendimentoChatModal from '../../components/AtendimentoChatModal/AtendimentoChatModal';
import ConciliacaoLinhaDoTempoUnificadaAtendimentosEEventos from '../../components/ConciliacaoLinhaDoTempoUnificadaAtendimentosEEventos/ConciliacaoLinhaDoTempoUnificadaAtendimentosEEventos';
import ParecSecaoProcessosLayoutPortalNovo from '../../components/ParecSecaoProcessosLayoutPortalNovo/ParecSecaoProcessosLayoutPortalNovo';
import ParecSecaoEventosComEscolhaDeFamiliaEModalLancamento from '../../components/ParecSecaoEventosComEscolhaDeFamiliaEModalLancamento/ParecSecaoEventosComEscolhaDeFamiliaEModalLancamento';
import ConciliacaoV3CabecalhoPastaLayoutPortalNovo from '../../components/ConciliacaoV3CabecalhoPastaLayoutPortalNovo/ConciliacaoV3CabecalhoPastaLayoutPortalNovo';
import ConciliacaoV3SecaoPecasEOficiosLayoutPortalNovo from '../../components/ConciliacaoV3SecaoPecasEOficiosLayoutPortalNovo/ConciliacaoV3SecaoPecasEOficiosLayoutPortalNovo';
import {
  ATENDIMENTOS_MOCK_INICIAIS_CONCILIACAO_POM,
  AUTOR_PADRAO_EVENTOS_PROCEDIMENTAIS_CAMARA_CONCILIAR,
  calculaTotalEconomiaAssistidoNosTermosAceitos,
  EVENTOS_PROCEDIMENTAIS_MOCK_INICIAIS_CONCILIACAO_POM,
  montaEventoAutomaticoArquivamentoPorConciliacao,
} from '../../data/conciliacao-eventos-procedimentais-catalogo-e-mocks-iniciais';
import { PECAS_MOCK_CONCILIACAO_PARA_TIMELINE_VISAO_GERAL } from '../../data/conciliacao-pecas-mock-para-timeline-visao-geral';

/** Processos vinculados à pasta (seção Processos + escolha obrigatória nos eventos PAREC).
 *  Classe / comarca / órgão julgador são fictícios (mock). */
const PROCESSOS_VINCULADOS_MOCK_PAREC = [
  {
    numero: '5000001-90.2021.8.21.0069',
    grau: '1º Grau',
    tipoProcesso: '',
    classe: 'Procedimento Comum Cível',
    comarca: 'Montenegro',
    orgaoJulgador: 'Juízo da 1ª Vara Cível da Comarca de Montenegro',
    principal: true,
  },
  {
    numero: '5000004-02.2024.8.21.7001',
    grau: '1º Grau',
    tipoProcesso: '',
    classe: 'Cumprimento de Sentença',
    comarca: 'Montenegro',
    orgaoJulgador: 'Juízo da 2ª Vara Cível da Comarca de Montenegro',
    principal: false,
  },
  {
    numero: '5000116-16.2022.8.21.0154',
    grau: '1º Grau',
    tipoProcesso: '',
    classe: 'Execução de Título Extrajudicial',
    comarca: 'Montenegro',
    orgaoJulgador: 'Juízo da 1ª Vara Cível da Comarca de Montenegro',
    principal: false,
  },
];

function dataHojeBrasileiraDdMmYyyy() {
  const d = new Date();
  const dia = String(d.getDate()).padStart(2, '0');
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  return `${dia}/${mes}/${d.getFullYear()}`;
}

const initialPastaData = {
  area: 'DIREITO CIVIL / Obrigações / Superendividamento',
  assistido: 'RODOLFO ALMEIDA COSTA',
  assunto: 'DIREITO CIVIL / Obrigações / Superendividamento',
  descricao:
    'Câmara Conciliar Público — tratativas com Banrisul e Santander. Acordo parcial com Banrisul; encaminhamento para ajuizamento quanto ao Santander (peça judicial em outra pasta).',
  status: 'Ativa',
  motivoArquivamento: null,
  lastStatusChangeBy: null,
  lastStatusChangeAt: null,
  processo: '—',
  comarca: 'Montenegro',
  orgaoJulgador: 'Câmara de Conciliação — Conciliar Público',
  classe: 'Conciliação extrajudicial / superendividamento',
  contatos: [
    {
      id: 'assistido_principal',
      nome: 'RODOLFO ALMEIDA COSTA',
      relacao: 'Assistido Principal',
      telefone: '(51) 90000-0000',
      hasWhatsapp: true,
    },
    {
      id: 'contato_credor_banrisul',
      nome: 'BANRISUL',
      relacao: 'Parte adversa',
      telefone: '(51) 3215-0000',
      hasWhatsapp: false,
    },
    {
      id: 'contato_credor_santander',
      nome: 'SANTANDER',
      relacao: 'Parte adversa',
      telefone: '(51) 3012-0000',
      hasWhatsapp: false,
    },
  ],
  counts: {
    atendimentos: ATENDIMENTOS_MOCK_INICIAIS_CONCILIACAO_POM.length,
    eventos: EVENTOS_PROCEDIMENTAIS_MOCK_INICIAIS_CONCILIACAO_POM.length,
    pecas: PECAS_MOCK_CONCILIACAO_PARA_TIMELINE_VISAO_GERAL.length,
    documentos: 0,
    observacoes: 0,
    assistidos: null,
    certidoes: null,
    processos: null,
    dadosPasta: null,
  },
  /** PoC: preenchido ao ser arquivar (valores econômicos simulados). */
  registroEconomicoSimuladoAposEncerramento: null,
};

export default function ParecPage() {
  const [pastaData, setPastaData] = useState(initialPastaData);
  const theme = useMantineTheme();

  const [archiveModalOpened, setArchiveModalOpened] = useState(false);
  const [reactivateModalOpened, setReactivateModalOpened] = useState(false);
  /** null = só cabeçalho/cards ao entrar (como Portal); seções sob demanda. */
  const [activePastaSection, setActivePastaSection] = useState(null);

  const [isWhatsappChatModalOpen, setIsWhatsappChatModalOpen] = useState(false);
  const [selectedContactIdForChat, setSelectedContactIdForChat] = useState(null);
  const [editingAtendimento, setEditingAtendimento] = useState(null);

  const [atendimentos, setAtendimentos] = useState(ATENDIMENTOS_MOCK_INICIAIS_CONCILIACAO_POM);
  const [eventosProcedimentais, setEventosProcedimentais] = useState(
    EVENTOS_PROCEDIMENTAIS_MOCK_INICIAIS_CONCILIACAO_POM
  );
  const [processosVinculados, setProcessosVinculados] = useState(PROCESSOS_VINCULADOS_MOCK_PAREC);
  const numerosProcessosVinculados = useMemo(
    () => processosVinculados.map((p) => p.numero),
    [processosVinculados]
  );

  const handleDefinirProcessoPrincipal = (numero) => {
    setProcessosVinculados((prev) => prev.map((p) => ({ ...p, principal: p.numero === numero })));
  };

  const handleExcluirProcessoVinculado = (numero) => {
    setProcessosVinculados((prev) => {
      const restantes = prev.filter((p) => p.numero !== numero);
      if (restantes.length > 0 && !restantes.some((p) => p.principal)) {
        restantes[0] = { ...restantes[0], principal: true };
      }
      return restantes;
    });
  };

  const [atendimentosActivePage, setAtendimentosActivePage] = useState(1);
  const [atendimentosItemsPerPage, setAtendimentosItemsPerPage] = useState('5');

  const pastaArquivada = pastaData.status === 'Arquivada';

  const pastaDataComContagensSincronizadas = useMemo(
    () => ({
      ...pastaData,
      counts: {
        ...pastaData.counts,
        atendimentos: atendimentos.length,
        eventos: eventosProcedimentais.length,
      },
    }),
    [pastaData, atendimentos.length, eventosProcedimentais.length]
  );

  const handleOpenArchiveModal = () => setArchiveModalOpened(true);
  const handleCloseArchiveModal = () => setArchiveModalOpened(false);
  const handleOpenReactivateModal = () => setReactivateModalOpened(true);
  const handleCloseReactivateModal = () => setReactivateModalOpened(false);

  const handleConfirmArchive = ({ motivo, observacao }) => {
    const timestamp = new Date();
    const user = 'Humberto Borges Ribeiro (3925811)';
    const totalEconomiaAssistido = calculaTotalEconomiaAssistidoNosTermosAceitos(
      eventosProcedimentais
    );
    const registroEconomicoSimuladoAposEncerramento = {
      registradoEm: timestamp.toISOString(),
      totalEconomizadoAssistido: totalEconomiaAssistido.valorFormatado,
      observacao:
        'Total economizado pelo assistido a partir dos termos de entendimento aceitos na pasta.',
    };

    setPastaData({
      ...pastaData,
      status: 'Arquivada',
      motivoArquivamento: motivo,
      observacaoArquivamento: observacao,
      lastStatusChangeBy: user,
      lastStatusChangeAt: timestamp,
      registroEconomicoSimuladoAposEncerramento,
    });

    const eventoAutoArquivamento = montaEventoAutomaticoArquivamentoPorConciliacao({
      motivo,
      observacao,
      dataBr: dataHojeBrasileiraDdMmYyyy(),
      autor: AUTOR_PADRAO_EVENTOS_PROCEDIMENTAIS_CAMARA_CONCILIAR,
    });
    if (eventoAutoArquivamento) {
      setEventosProcedimentais((prev) => [eventoAutoArquivamento, ...prev]);
    }

    handleCloseArchiveModal();

    notifications.show({
      title: 'Economia do assistido registrada',
      message: eventoAutoArquivamento
        ? `Total economizado pelo assistido: ${totalEconomiaAssistido.valorFormatado}. Evento “${motivo}” lançado na Visão Geral.`
        : `Total economizado pelo assistido: ${totalEconomiaAssistido.valorFormatado}.`,
      color: 'teal',
      autoClose: 8000,
    });
  };

  const handleSaveDadosPasta = ({ area, assunto, descricao }) => {
    setPastaData((prev) => ({
      ...prev,
      area,
      assunto,
      descricao,
    }));
  };

  const handleConfirmReactivate = () => {
    const timestamp = new Date();
    const user = 'Humberto Borges Ribeiro (3925811)';
    setPastaData({
      ...pastaData,
      status: 'Ativa',
      motivoArquivamento: null,
      observacaoArquivamento: null,
      lastStatusChangeBy: user,
      lastStatusChangeAt: timestamp,
      registroEconomicoSimuladoAposEncerramento: null,
    });
    handleCloseReactivateModal();
  };

  const handleSectionSelect = (section) => {
    setActivePastaSection((prevSection) => (prevSection === section ? null : section));
  };

  const handleSaveAtendimentoCallback = (atendimentoData) => {
    const atendimentoComUsuario = {
      ...atendimentoData,
      kind: 'atendimento',
      registradoPor: atendimentoData.registradoPor || 'Humberto Borges Ribeiro',
    };
    setAtendimentos((prevAtendimentos) => {
      const index = prevAtendimentos.findIndex((a) => a.id === atendimentoData.id);
      if (index > -1) {
        const newAtendimentos = [...prevAtendimentos];
        newAtendimentos[index] = atendimentoComUsuario;
        return newAtendimentos;
      }
      return [atendimentoComUsuario, ...prevAtendimentos];
    });
    if (editingAtendimento) {
      setEditingAtendimento(null);
    }
  };

  const handleEditAtendimento = (atendimento) => {
    if (pastaArquivada) return;
    const contactId = pastaData.contatos.find((c) => c.nome === atendimento.assistido)?.id;
    setSelectedContactIdForChat(contactId || pastaData.contatos[0]?.id || null);
    setEditingAtendimento(atendimento);
    setIsWhatsappChatModalOpen(true);
  };

  const handleNovoAtendimento = () => {
    if (pastaArquivada) return;
    setSelectedContactIdForChat(pastaData.contatos[0]?.id || null);
    setEditingAtendimento(null);
    setIsWhatsappChatModalOpen(true);
  };

  const handleCloseWhatsappModal = () => {
    setIsWhatsappChatModalOpen(false);
    setEditingAtendimento(null);
  };

  const handleAdicionarEventoProcedimental = (novoEvento) => {
    if (pastaArquivada) return;
    setEventosProcedimentais((prev) => [novoEvento, ...prev]);
    notifications.show({
      title: 'Evento lançado',
      message: 'Evento procedimental registrado (mock). Não contabiliza como atendimento.',
      color: 'violet',
    });
  };

  const handleAtualizarEventoProcedimental = (eventoAtualizado) => {
    if (pastaArquivada) return;
    setEventosProcedimentais((prev) =>
      prev.map((evento) => (evento.id === eventoAtualizado.id ? { ...evento, ...eventoAtualizado } : evento))
    );
    notifications.show({
      title: 'Evento atualizado',
      message: 'Alterações salvas (mock).',
      color: 'violet',
    });
  };

  const handleExcluirEventoProcedimental = (idEvento) => {
    if (pastaArquivada) return;
    setEventosProcedimentais((prev) => prev.filter((evento) => evento.id !== idEvento));
    notifications.show({
      title: 'Evento excluído',
      message: 'Evento removido da pasta (mock).',
      color: 'red',
    });
  };

  return (
    <>
      <Flex gap={0} pb="xl">
        <Box style={{ width: 250, minWidth: 250, maxWidth: 250, flexShrink: 0, height: '100%' }}>
          <Image
            src="/menulateral.png"
            alt="Menu Lateral"
            fit="contain"
            style={{
              width: 250,
              height: 'calc(100vh - 40px)',
              position: 'sticky',
              top: '20px',
              filter: pastaArquivada ? 'grayscale(0.85)' : undefined,
              opacity: pastaArquivada ? 0.85 : 1,
            }}
          />
        </Box>

        <Box
          style={{
            flex: 1,
            paddingLeft: theme.spacing.md,
            paddingRight: theme.spacing.md,
          }}
        >
          {pastaArquivada && (
            <Alert
              icon={<IconArchive size={18} />}
              title="Pasta encerrada / arquivada"
              color="gray"
              mb="md"
              variant="filled"
            >
              <Text size="sm">
                Esta pasta está arquivada. Novos atendimentos e eventos estão desabilitados.
                {pastaData.registroEconomicoSimuladoAposEncerramento ? (
                  <>
                    {' '}
                    Total economizado pelo assistido:{' '}
                    <strong>
                      {pastaData.registroEconomicoSimuladoAposEncerramento.totalEconomizadoAssistido}
                    </strong>
                    .
                  </>
                ) : null}
              </Text>
            </Alert>
          )}

          <Paper
            withBorder={pastaArquivada}
            p={pastaArquivada ? 'xs' : 0}
            radius="md"
            style={{
              borderColor: pastaArquivada ? theme.colors.gray[5] : undefined,
              backgroundColor: pastaArquivada ? theme.colors.gray[1] : undefined,
              opacity: pastaArquivada ? 0.96 : 1,
            }}
          >
            <ConciliacaoV3CabecalhoPastaLayoutPortalNovo
              pastaData={pastaDataComContagensSincronizadas}
              activeSection={activePastaSection}
              onSectionSelect={handleSectionSelect}
              onOpenArchiveModal={handleOpenArchiveModal}
              onOpenReactivateConfirmModal={handleOpenReactivateModal}
              onSaveDadosPasta={handleSaveDadosPasta}
              secoesRenderizadasPelaPagina={['processos']}
            />

            {activePastaSection === 'processos' && (
              <ParecSecaoProcessosLayoutPortalNovo
                processos={processosVinculados}
                onDefinirPrincipal={handleDefinirProcessoPrincipal}
                onExcluirProcesso={handleExcluirProcessoVinculado}
                desabilitarAlteracoes={pastaArquivada}
              />
            )}

            {activePastaSection === 'visaoGeral' && (
              <ConciliacaoLinhaDoTempoUnificadaAtendimentosEEventos
                atendimentos={atendimentos}
                eventos={eventosProcedimentais}
                pecas={PECAS_MOCK_CONCILIACAO_PARA_TIMELINE_VISAO_GERAL}
              />
            )}

            {activePastaSection === 'atendimentos' && (
              <AtendimentosPastaTable
                atendimentos={atendimentos}
                atendimentosActivePage={atendimentosActivePage}
                setAtendimentosActivePage={setAtendimentosActivePage}
                atendimentosItemsPerPage={atendimentosItemsPerPage}
                setAtendimentosItemsPerPage={setAtendimentosItemsPerPage}
                onEdit={handleEditAtendimento}
                onNovoAtendimento={handleNovoAtendimento}
                desabilitarNovoAtendimento={pastaArquivada}
              />
            )}

            {activePastaSection === 'eventos' && (
              <ParecSecaoEventosComEscolhaDeFamiliaEModalLancamento
                eventos={eventosProcedimentais}
                onAdicionarEvento={handleAdicionarEventoProcedimental}
                onAtualizarEvento={handleAtualizarEventoProcedimental}
                onExcluirEvento={handleExcluirEventoProcedimental}
                contatosDaPasta={pastaData.contatos}
                processosDaPasta={numerosProcessosVinculados}
                desabilitarNovosLancamentosPorPastaArquivada={pastaArquivada}
              />
            )}

            {activePastaSection === 'pecas' && (
              <ConciliacaoV3SecaoPecasEOficiosLayoutPortalNovo
                pecas={[]}
                contatosDaPasta={pastaData.contatos}
                processoPadrao={pastaData.processo === '—' ? '' : pastaData.processo}
              />
            )}
          </Paper>
        </Box>
      </Flex>

      <Group justify="center" mt="xl" pb="xl">
        <Link href="/">
          <Text c="dimmed" size="sm">
            Voltar para a Central
          </Text>
        </Link>
      </Group>

      <ArchivePastaModal
        opened={archiveModalOpened}
        onClose={handleCloseArchiveModal}
        onConfirm={handleConfirmArchive}
      />

      <ModalConfirmacaoAssustadora
        opened={reactivateModalOpened}
        onClose={handleCloseReactivateModal}
        onConfirm={handleConfirmReactivate}
        title="Confirmar Desarquivamento de Pasta"
        alertIcon={<IconAlertCircle size={16} style={{ color: theme.colors.yellow[8] }} />}
        alertColor="yellow"
        alertMessage="Atenção: Desarquivar a pasta a torna visível na lista de pastas de seus assistidos e tem impacto direto nos relatórios de inteligência de negócio."
        bodyText={`A pasta foi arquivada pelo motivo: ${pastaData.motivoArquivamento || 'Não especificado'}. Confirma o desarquivamento?`}
        checkboxLabel="Declaro ciência das implicações e confirmo o desarquivamento desta pasta."
        confirmButtonLabel="Confirmar Desarquivamento"
      />

      {activePastaSection === 'atendimentos' && !pastaArquivada && (
        <Affix position={{ bottom: theme.spacing.xl, right: theme.spacing.xl }}>
          <Tooltip label="Novo Atendimento" withArrow position="left">
            <ActionIcon
              size="xl"
              radius="xl"
              color="teal"
              variant="filled"
              onClick={handleNovoAtendimento}
            >
              <IconPlus style={{ width: '60%', height: '60%' }} />
            </ActionIcon>
          </Tooltip>
        </Affix>
      )}

      <AtendimentoChatModal
        opened={isWhatsappChatModalOpen}
        onClose={handleCloseWhatsappModal}
        contact={pastaData.contatos.find((c) => c.id === selectedContactIdForChat)}
        pastaProcesso={pastaData.processo}
        onSave={handleSaveAtendimentoCallback}
        initialData={editingAtendimento}
      />
    </>
  );
}
