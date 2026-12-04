'use client';

import Link from 'next/link';
import { ActionIcon, Anchor, Avatar, Badge, Box, Button, Group, Menu, Paper, Text, UnstyledButton } from '@mantine/core';
import { IconArrowRight, IconCalendar, IconDotsVertical, IconFolder, IconLock, IconUser } from '@tabler/icons-react';
import { ETIQUETAS_USO_GERAL } from '../../data/quadro-tarefas-defensoria-mocks';
import EtiquetaTarefa from './EtiquetaTarefa';

const plural = (n) => `${n} ${n === 1 ? 'dia' : 'dias'}`;

export function textoPrazo(dias) {
  if (dias < 0) return `Vencida há ${plural(-dias)}`;
  if (dias === 0) return 'Vence hoje';
  const data = new Date();
  data.setDate(data.getDate() + dias);
  return `${data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} (em ${plural(dias)})`;
}

export function iniciais(nome) {
  const partes = nome.split(' ').filter(Boolean);
  return `${partes[0][0]}${partes.length > 1 ? partes[partes.length - 1][0] : ''}`;
}

/** "Câmara de Autocomposição..." -> "CA"; "1ª DEFENSORIA..." -> "1D". */
export const iniciaisSetor = (setor) =>
  setor.split(' ').filter((p) => p.length > 2 || /^\d/.test(p)).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

export default function CartaoTarefa({
  tarefa,
  defensoria,
  colunaId,
  diasNaEtapa: dias,
  etapas,
  etiquetasEquipe,
  membros,
  nomeResponsavel,
  podeMover,
  podeDistribuir,
  podeVerDados,
  emArraste,
  onAbrir,
  onMover,
  onAtribuir,
  onAssumir,
  onArrastar,
  onSoltar,
}) {
  const concluida = tarefa.situacao === 'concluida';
  const temPrazo = tarefa.prazoDias !== null;
  const vencida = !concluida && temPrazo && tarefa.prazoDias < 0;
  const titulo = podeVerDados ? tarefa.titulo : 'Tarefa em pasta sigilosa';
  const daEquipe = etiquetasEquipe.filter((e) => tarefa.etiquetas.includes(e.id));
  const setorResponsavel = (
    <Group gap={6} wrap="nowrap">
      <Avatar size={24} radius="xl" color="blue" variant="filled">
        {iniciaisSetor(tarefa.responsavelSetor)}
      </Avatar>
      <Text fz={12} lh={1.2}>
        {tarefa.responsavelSetor}
      </Text>
    </Group>
  );
  const comOutroSetor = tarefa.responsavelSetor !== defensoria;
  const deUsoGeral = ETIQUETAS_USO_GERAL.filter((e) => tarefa.etiquetas.includes(e.id));

  return (
    <Paper
      withBorder
      radius="md"
      p="sm"
      draggable={podeMover}
      onClick={podeVerDados ? onAbrir : undefined}
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', tarefa.id);
        onArrastar();
      }}
      onDragEnd={onSoltar}
      style={{
        cursor: podeVerDados ? 'pointer' : 'default',
        opacity: emArraste ? 0.45 : 1,
        borderColor: vencida ? '#ffa8a8' : undefined,
      }}
    >
      <Group justify="space-between" wrap="nowrap" align="flex-start" gap={4}>
        <Box>
          <Text fz={11} c="dimmed">
            #{tarefa.numero}
          </Text>
          <Text
            component={podeVerDados ? UnstyledButton : 'span'}
            display="block"
            fz={14}
            fw={700}
            lh={1.3}
            c="#495057"
          >
            {tarefa.sigilosa && <IconLock size={14} style={{ marginRight: 4, verticalAlign: -2 }} aria-label="Sigilosa" />}
            {titulo}
          </Text>
        </Box>
        {(podeMover || podeDistribuir) && (
          // Os cliques do menu (inclusive no portal) não devem abrir a tarefa.
          <Box onClick={(e) => e.stopPropagation()}>
            <Menu position="bottom-end" withinPortal>
              <Menu.Target>
                <ActionIcon variant="subtle" color="gray" size="sm" aria-label={`Ações da tarefa: ${titulo}`}>
                  <IconDotsVertical size={16} />
                </ActionIcon>
              </Menu.Target>
              <Menu.Dropdown mah={340} style={{ overflowY: 'auto' }}>
                {podeMover && (
                  <>
                    <Menu.Label>Mover para</Menu.Label>
                    {etapas
                      .filter((e) => e.id !== colunaId)
                      .map((e) => (
                        <Menu.Item key={e.id} leftSection={<IconArrowRight size={14} />} onClick={() => onMover(e.id)}>
                          {e.nome}
                        </Menu.Item>
                      ))}
                  </>
                )}
                {podeDistribuir && (
                  <>
                    <Menu.Label>Atribuir a</Menu.Label>
                    {membros
                      .filter((m) => m.id !== tarefa.responsavelId)
                      .map((m) => (
                        <Menu.Item key={m.id} leftSection={<IconUser size={14} />} onClick={() => onAtribuir(m.id)}>
                          {m.nome}
                        </Menu.Item>
                      ))}
                    {tarefa.responsavelId && <Menu.Item onClick={() => onAtribuir(null)}>Devolver ao setor</Menu.Item>}
                  </>
                )}
              </Menu.Dropdown>
            </Menu>
          </Box>
        )}
      </Group>

      {podeVerDados && tarefa.pasta && (
        <Group gap={6} mt={6}>
          <Text fz={13} c="dimmed">
            {tarefa.assistido}
          </Text>
          <Anchor
            component={Link}
            href="/pasta"
            fz={13}
            draggable={false}
            c="#2f6f5b"
            onClick={(e) => e.stopPropagation()}
          >
            <IconFolder size={13} style={{ verticalAlign: -2 }} aria-hidden /> #{tarefa.pasta}
          </Anchor>
        </Group>
      )}

      {podeVerDados && (daEquipe.length > 0 || deUsoGeral.length > 0) && (
        <Group gap={4} mt={8}>
          {daEquipe.map((e) => (
            <EtiquetaTarefa key={e.id} nome={e.nome} cor={e.cor} setor={defensoria} />
          ))}
          {deUsoGeral.map((e) => (
            <EtiquetaTarefa key={e.id} nome={e.nome} cor={e.cor} />
          ))}
        </Group>
      )}

      {!concluida && temPrazo && (
        <Badge
          mt={8}
          size="sm"
          variant={vencida ? 'filled' : 'light'}
          color={vencida ? 'red' : 'gray'}
          tt="none"
          leftSection={<IconCalendar size={11} />}
        >
          {textoPrazo(tarefa.prazoDias)}
        </Badge>
      )}

      <Group justify="space-between" mt={10} gap={6}>
        {comOutroSetor ? (
          <Box>
            <Text fz={11} fw={700} c="orange.9" mb={4}>
              Com outro setor
            </Text>
            {setorResponsavel}
          </Box>
        ) : tarefa.responsavelId ? (
          <Group gap={6} wrap="nowrap">
            <Avatar size={24} radius="xl" color="teal">
              {iniciais(nomeResponsavel)}
            </Avatar>
            <Text fz={12} lh={1.2}>
              {nomeResponsavel}
            </Text>
          </Group>
        ) : concluida || !podeVerDados ? (
          setorResponsavel
        ) : (
          <Box>
          {setorResponsavel}
          <Button
            mt={6}
            size="compact-xs"
            variant="outline"
            color="#2f6f5b"
            onClick={(e) => {
              e.stopPropagation();
              onAssumir();
            }}
          >
            Assumir tarefa
          </Button>
          </Box>
        )}
        {!concluida && dias > 0 && (
          <Text fz={11} c={dias >= 5 ? 'orange.8' : 'dimmed'}>
            há {plural(dias)} na etapa
          </Text>
        )}
      </Group>
    </Paper>
  );
}
