'use client';

import React, { useState } from 'react';
import { Box, Title, Group, ThemeIcon, Button, Menu, Alert } from '@mantine/core';
import { IconFileText, IconPlus, IconEdit, IconUpload, IconStar, IconFiles, IconInfoCircle, IconSparkles } from '@tabler/icons-react';
import PecaParaAprovarCard from '../PecaParaAprovarCard/PecaParaAprovarCard';
import PortalIaModal from '../PortalIaModal/PortalIaModal';
import ConciliacaoFormularioInlineNovaPecaAPartirDeArquivo from '../ConciliacaoFormularioInlineNovaPecaAPartirDeArquivo/ConciliacaoFormularioInlineNovaPecaAPartirDeArquivo';
import pecasDataPadrao from '../../data/pecas-para-aprovar-data.json';

/**
 * @param {object} props
 * @param {Array|undefined} props.pecas — se informado, usa esta lista (ex.: [] na PoC Conciliação);
 *   se omitido, mantém o mock padrão de outras pastas.
 * @param {boolean} [props.habilitarFormularioInlineNovaPecaAPartirDeArquivo] — Conciliação V2: mostra formulário inline.
 * @param {Array} [props.contatosDaPasta] — para preencher requerentes no formulário inline.
 * @param {string} [props.processoPadrao] — valor inicial do campo Processo.
 * @param {function} [props.onSalvarNovaPecaAPartirDeArquivoMock] — callback ao salvar (PoC).
 */
export default function PecaseOficiosList({
  pecas,
  habilitarFormularioInlineNovaPecaAPartirDeArquivo = false,
  contatosDaPasta = [],
  processoPadrao = '',
  onSalvarNovaPecaAPartirDeArquivoMock,
}) {
  const [portalIaModalOpened, setPortalIaModalOpened] = useState(false);
  const [formularioInlineAPartirDeArquivoVisivel, setFormularioInlineAPartirDeArquivoVisivel] =
    useState(false);
  const pecasParaExibir = pecas !== undefined ? pecas : pecasDataPadrao;

  const handleCliqueAPartirDeArquivo = () => {
    if (habilitarFormularioInlineNovaPecaAPartirDeArquivo) {
      setFormularioInlineAPartirDeArquivoVisivel(true);
    }
  };

  return (
    <Box mt="xl" p="md" bg="white" style={{ borderRadius: '8px', border: '1px solid #e9ecef' }}>
      <Group justify="space-between" mb="lg">
        <Group>
          <ThemeIcon variant="light" size="xl" color="#e67e22">
            <IconFileText style={{ width: '70%', height: '70%' }} />
          </ThemeIcon>
          <Title order={3} c="#e67e22">Peças</Title>
        </Group>
        
        <Menu shadow="md" width={320}>
          <Menu.Target>
            <Button color="teal.8" leftSection={<IconPlus size={16} />}>
              Nova peça
            </Button>
          </Menu.Target>

          <Menu.Dropdown>
            <Menu.Item leftSection={<IconFileText size={14} />}>
              Nova usando Editor Online ou LibreOffice
            </Menu.Item>
            <Menu.Item leftSection={<IconEdit size={14} />}>
              Nova usando o assistente de criação de peça
            </Menu.Item>
            <Menu.Item leftSection={<IconEdit size={14} />}>
              Nova com edição integrada
            </Menu.Item>
            <Menu.Item 
              leftSection={<IconSparkles size={14} />}
              onClick={() => setPortalIaModalOpened(true)}
            >
              Nova usando Portal-IA
            </Menu.Item>
            <Menu.Item
              leftSection={<IconUpload size={14} />}
              onClick={handleCliqueAPartirDeArquivo}
            >
              A partir de arquivo
            </Menu.Item>
            <Menu.Item leftSection={<IconStar size={14} />}>
              A partir de favorita
            </Menu.Item>
            <Menu.Item leftSection={<IconFiles size={14} />}>
              A partir do banco de peças
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </Group>

      {formularioInlineAPartirDeArquivoVisivel && (
        <ConciliacaoFormularioInlineNovaPecaAPartirDeArquivo
          contatosDaPasta={contatosDaPasta}
          processoPadrao={processoPadrao}
          onCancelar={() => setFormularioInlineAPartirDeArquivoVisivel(false)}
          onSalvarMock={(payload) => {
            onSalvarNovaPecaAPartirDeArquivoMock?.(payload);
            setFormularioInlineAPartirDeArquivoVisivel(false);
          }}
        />
      )}

      {pecasParaExibir.length === 0 ? (
        <Alert variant="light" color="blue" icon={<IconInfoCircle size={16} />} mt="md">
          Ainda não há peças para esta pasta.
        </Alert>
      ) : (
        <Box>
          {pecasParaExibir.map((peca) => (
            <PecaParaAprovarCard key={peca.id} peca={peca} />
          ))}
        </Box>
      )}

      <PortalIaModal
        opened={portalIaModalOpened}
        onClose={() => setPortalIaModalOpened(false)}
      />
    </Box>
  );
}
