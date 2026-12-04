'use client';

import { useState } from 'react';
import { Box, Group, Text, Textarea, ThemeIcon, UnstyledButton } from '@mantine/core';
import {
  IconUsers,
  IconLayoutKanban,
  IconMessageFilled,
  IconFileTextFilled,
  IconBookmarkFilled,
  IconClipboardList,
  IconUserHeart,
  IconNote,
  IconPlus,
} from '@tabler/icons-react';

/** Identificadores das abas/seções da página Minha Defensoria. */
export const CHAVES_SECOES_MINHA_DEFENSORIA = {
  EQUIPE: 'equipe',
  QUADRO_TAREFAS: 'quadro-tarefas',
  SMS: 'sms',
  SOLICITACOES_DOCUMENTO: 'solicitacoes-documento',
  PECAS_FAVORITAS: 'pecas-favoritas',
  PROMPTS_TRIAGEM: 'prompts-triagem',
  ASSISTIDOS_ATENDIDOS: 'assistidos-atendidos',
};

/** Medidas do padrão visual da Pasta (Portal novo): o bloco Notas ocupa a altura de duas fileiras. */
const ALTURA_CARTAO_PX = 56;
const LARGURA_CARTAO_PX = 225;
const LARGURA_NOTAS_PX = 290;
const ESPACO_PX = 10;

const DEFINICOES_VISUAIS_CARTOES_SECOES_MINHA_DEFENSORIA = [
  {
    key: CHAVES_SECOES_MINHA_DEFENSORIA.EQUIPE,
    label: 'Equipe de trabalho',
    Icon: IconUsers,
    corAcento: '#1971c2',
    corTint: '#e7f5ff',
    corOutline: '#a5d8ff',
    badgeProp: 'equipeCount',
  },
  {
    key: CHAVES_SECOES_MINHA_DEFENSORIA.QUADRO_TAREFAS,
    label: 'Quadro de tarefas',
    Icon: IconLayoutKanban,
    corAcento: '#4263eb',
    corTint: '#edf2ff',
    corOutline: '#bac8ff',
    badgeProp: 'quadroTarefasCount',
  },
  {
    key: CHAVES_SECOES_MINHA_DEFENSORIA.SMS,
    label: 'SMS recebidos',
    Icon: IconMessageFilled,
    corAcento: '#2f9e44',
    corTint: '#ebfbee',
    corOutline: '#b2f2bb',
    badgeProp: 'smsCount',
  },
  {
    key: CHAVES_SECOES_MINHA_DEFENSORIA.SOLICITACOES_DOCUMENTO,
    label: 'Solicitações de documento',
    Icon: IconFileTextFilled,
    corAcento: '#e8590c',
    corTint: '#fff4e6',
    corOutline: '#ffd8a8',
    badgeProp: 'solicitacoesCount',
  },
  {
    key: CHAVES_SECOES_MINHA_DEFENSORIA.PECAS_FAVORITAS,
    label: 'Peças favoritas',
    Icon: IconBookmarkFilled,
    corAcento: '#1098ad',
    corTint: '#e3fafc',
    corOutline: '#99e9f2',
    badgeProp: 'pecasCount',
  },
  {
    key: CHAVES_SECOES_MINHA_DEFENSORIA.PROMPTS_TRIAGEM,
    label: 'Prompts de triagem',
    Icon: IconClipboardList,
    corAcento: '#845ef7',
    corTint: '#f3f0ff',
    corOutline: '#d0bfff',
    badgeProp: 'promptsCount',
  },
  {
    key: CHAVES_SECOES_MINHA_DEFENSORIA.ASSISTIDOS_ATENDIDOS,
    label: 'Assistidos atendidos',
    Icon: IconUserHeart,
    corAcento: '#c92a2a',
    corTint: '#fff5f5',
    corOutline: '#ffc9c9',
    badgeProp: 'assistidosCount',
  },
];

function CartaoSecao({ definicao, contagem, selecionado, onClick }) {
  const { label, Icon, corAcento, corTint, corOutline } = definicao;
  const corMoldura = selecionado ? corAcento : corOutline;
  return (
    <UnstyledButton
      type="button"
      aria-current={selecionado ? 'page' : undefined}
      aria-label={`Abrir seção: ${label} (${contagem})`}
      onClick={onClick}
      style={{
        position: 'relative',
        height: ALTURA_CARTAO_PX,
        padding: '0 30px 0 15px',
        display: 'flex',
        alignItems: 'center',
        gap: 13,
        boxSizing: 'border-box',
        overflow: 'hidden',
        borderRadius: 10,
        border: `1px solid ${corMoldura}`,
        // Segundo pixel da moldura ativa sem deslocar o conteúdo.
        boxShadow: selecionado ? `inset 0 0 0 1px ${corAcento}` : 'none',
        background: selecionado ? corTint : '#fff',
      }}
    >
      <ThemeIcon size={35} radius="xl" style={{ background: corAcento, color: '#fff', flexShrink: 0 }}>
        <Icon size={19} aria-hidden />
      </ThemeIcon>
      <Text fw={700} fz={15} lh={1.25} c="#495057" lineClamp={2}>
        {label}
      </Text>
      <Box
        component="span"
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          minWidth: 25,
          height: 20,
          padding: '0 8px',
          textAlign: 'center',
          fontSize: 12,
          fontWeight: 700,
          lineHeight: '19px',
          borderBottomLeftRadius: 8,
          borderLeft: `1px solid ${corMoldura}`,
          borderBottom: `1px solid ${corMoldura}`,
          background: selecionado ? corAcento : corTint,
          color: selecionado ? '#fff' : corAcento,
        }}
      >
        {contagem}
      </Box>
    </UnstyledButton>
  );
}

/** Uma nota por defensoria, só em memória (PoC). */
function BlocoNotas({ valor, aoAlterar }) {
  const [editando, setEditando] = useState(false);
  const temNota = valor.trim() !== '';
  return (
    <Box
      style={{
        flex: `0 1 ${LARGURA_NOTAS_PX}px`,
        minWidth: 200,
        minHeight: ALTURA_CARTAO_PX * 2 + ESPACO_PX,
        padding: 8,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        border: '2px dashed #dee2e6',
        borderRadius: 10,
      }}
    >
      <Group gap={6} mb={6}>
        <IconNote size={16} aria-hidden />
        <Text fz={14} lh={1.2} fw={500}>
          Notas
        </Text>
      </Group>
      {editando ? (
        <Textarea
          autoFocus
          aria-label="Texto da nota"
          placeholder="Escreva uma nota..."
          value={valor}
          onChange={(e) => aoAlterar(e.currentTarget.value)}
          onBlur={() => setEditando(false)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setEditando(false);
          }}
          style={{ flex: 1 }}
          styles={{
            wrapper: { height: '100%' },
            input: { height: '100%', minHeight: 74, resize: 'none', background: '#fff9db' },
          }}
        />
      ) : (
        <UnstyledButton
          onClick={() => setEditando(true)}
          aria-label={temNota ? `Editar nota: ${valor}` : 'Adicionar nota'}
          style={{
            flex: 1,
            minHeight: 74,
            padding: 8,
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: temNota ? 'flex-start' : 'center',
            justifyContent: temNota ? 'flex-start' : 'center',
            border: temNota ? '1px solid #ffe066' : '2px dashed #dee2e6',
            borderRadius: 8,
            background: temNota ? '#fff9db' : 'transparent',
          }}
        >
          {temNota ? (
            <Text fz={14} lh={1.3} lineClamp={3} style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
              {valor}
            </Text>
          ) : (
            <IconPlus size={30} aria-hidden />
          )}
        </UnstyledButton>
      )}
    </Box>
  );
}

/** Navegação no visual da Pasta (Portal novo): Notas à esquerda e cartões achatados em duas fileiras. */
export default function MinhaDefensoriaNavegacaoSecoesEmCartoesComIconeEBadge({
  secaoAtivaChaveSlug,
  aoAlterarSecaoAtivaSomenteCliente,
  badgesNumerosPorPropriedadeNome,
  defensoriaSelecionada,
  /** Quando `false`, exibe só o cartão “Equipe de trabalho” (ex.: usuário não integra a equipe desta defensoria). */
  exibirTodasSecoesMinhaDefensoria = true,
}) {
  const [notasPorDefensoria, setNotasPorDefensoria] = useState({});

  const definicoesVisiveis = exibirTodasSecoesMinhaDefensoria
    ? DEFINICOES_VISUAIS_CARTOES_SECOES_MINHA_DEFENSORIA
    : DEFINICOES_VISUAIS_CARTOES_SECOES_MINHA_DEFENSORIA.filter(
        (definicao) => definicao.key === CHAVES_SECOES_MINHA_DEFENSORIA.EQUIPE
      );

  return (
    <Box mb="xl" style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      {exibirTodasSecoesMinhaDefensoria && (
        <BlocoNotas
          key={defensoriaSelecionada}
          valor={notasPorDefensoria[defensoriaSelecionada] || ''}
          aoAlterar={(texto) =>
            setNotasPorDefensoria((anteriores) => ({ ...anteriores, [defensoriaSelecionada]: texto }))
          }
        />
      )}
      <Box
        style={{
          flex: '1 1 400px',
          maxWidth: LARGURA_CARTAO_PX * 4 + ESPACO_PX * 3,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))',
          gridAutoRows: ALTURA_CARTAO_PX,
          alignContent: 'start',
          gap: ESPACO_PX,
        }}
      >
        {definicoesVisiveis.map((definicao) => (
          <CartaoSecao
            key={definicao.key}
            definicao={definicao}
            contagem={badgesNumerosPorPropriedadeNome?.[definicao.badgeProp] ?? 0}
            selecionado={secaoAtivaChaveSlug === definicao.key}
            onClick={() => aoAlterarSecaoAtivaSomenteCliente(definicao.key)}
          />
        ))}
      </Box>
    </Box>
  );
}

/** Painel de conteúdo com a barra verde de título usada nas seções da Pasta. */
export function PainelSecaoMinhaDefensoria({ secao, titulo, complementoTitulo, acao, children }) {
  const definicao = DEFINICOES_VISUAIS_CARTOES_SECOES_MINHA_DEFENSORIA.find((d) => d.key === secao);
  const Icon = definicao.Icon;
  return (
    <Box style={{ border: '1px solid #dee2e6', borderRadius: 10, overflow: 'hidden', background: '#fff' }}>
      <Group justify="space-between" px={12} py={7} style={{ minHeight: 50, background: '#2f6f5b', color: '#fff' }}>
        <Group gap={12} wrap="nowrap">
          <ThemeIcon size={35} radius="xl" style={{ background: '#286150', color: '#fff', flexShrink: 0 }}>
            <Icon size={19} aria-hidden />
          </ThemeIcon>
          <Text component="h3" m={0} fz={22} lh={1.2} fw={500}>
            {titulo || definicao.label}
          </Text>
          {complementoTitulo}
        </Group>
        {acao}
      </Group>
      <Box p="md">{children}</Box>
    </Box>
  );
}
