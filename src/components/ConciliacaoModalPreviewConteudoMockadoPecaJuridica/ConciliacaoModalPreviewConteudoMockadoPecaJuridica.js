'use client';

import React from 'react';
import { Modal, Box, Text, Stack, Divider } from '@mantine/core';

/**
 * Modal PoC: preview mockado do conteúdo de uma peça (layout de petição).
 * Narrativa: inicial contra o Santander após sessão sem acordo.
 */
export default function ConciliacaoModalPreviewConteudoMockadoPecaJuridica({
  opened,
  onClose,
  tituloModal = 'Visualizar peça',
}) {
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={tituloModal}
      size="lg"
      centered
      styles={{
        body: { backgroundColor: '#e9ecef', padding: '1.25rem' },
      }}
    >
      <Box
        bg="white"
        p="xl"
        style={{
          maxWidth: 680,
          margin: '0 auto',
          boxShadow: '0 1px 4px rgba(0,0,0,0.12)',
          fontFamily: 'Times New Roman, Times, serif',
          color: '#111',
          lineHeight: 1.45,
        }}
      >
        <Stack align="center" gap={4} mb="xl">
          <Box
            component="svg"
            width={56}
            height={56}
            viewBox="0 0 64 64"
            aria-hidden
            style={{ display: 'block' }}
          >
            <circle cx="32" cy="32" r="30" fill="#1a3a6b" />
            <circle cx="32" cy="32" r="24" fill="#f5f0e6" />
            <path
              d="M32 14 L36 26 H48 L38 34 L42 46 L32 38 L22 46 L26 34 L16 26 H28 Z"
              fill="#1a3a6b"
            />
          </Box>
          <Text fw={700} size="sm" tt="uppercase" ta="center" style={{ letterSpacing: 0.5 }}>
            Defensoria Pública
          </Text>
          <Text size="xs" tt="uppercase" ta="center" c="dimmed">
            Estado do Rio Grande do Sul
          </Text>
        </Stack>

        <Text fw={700} size="sm" tt="uppercase" ta="center" mb="xl" mt="md">
          Ao Juízo da Vara Cível da Comarca de Montenegro/RS
        </Text>

        <Text fw={700} size="sm" mb="xl">
          Objeto: Ação revisional / cobrança indevida — superendividamento — réu Banco Santander
          (S.A.), após frustrada a conciliação extrajudicial na Câmara Conciliar
        </Text>

        <Text size="sm" style={{ textIndent: 0, marginLeft: '28%', textAlign: 'justify' }}>
          <Text span fw={700} tt="uppercase">
            Rodolfo Almeida Costa
          </Text>
          , brasileiro, solteiro, trabalhador autônomo, CPF n.º 000.000.000-00, residente e
          domiciliado na Rua Exemplo, 100, Bairro Centro, em Montenegro/RS, CEP 90.000-000,
          telefone de contato n.º (51) 90000-0000, por intermédio da Defensoria Pública do Estado
          do Rio Grande do Sul, vem, respeitosamente, à presença de Vossa Excelência, propor a
          presente ação em face do Banco Santander (Brasil) S.A., diante da ausência de acordo na
          sessão de entendimento realizada em 20/06/2026, requerendo a revisão das cláusulas
          contratuais e demais providências de direito.
        </Text>

        <Divider my="xl" color="transparent" />

        <Text size="sm" style={{ marginLeft: '28%', textAlign: 'justify' }} mb="md">
          Nestes termos, pede deferimento.
        </Text>

        <Text size="sm" ta="center" mt="xl">
          Montenegro/RS, 25 de junho de 2026.
        </Text>
      </Box>
    </Modal>
  );
}
