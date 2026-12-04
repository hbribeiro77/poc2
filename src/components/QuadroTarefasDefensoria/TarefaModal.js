'use client';

import { useState } from 'react';
import { ActionIcon, Avatar, Box, Button, Group, Modal, Popover, Select, Stack, Switch, Text, Textarea, TextInput, Tooltip } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { notifications } from '@mantine/notifications';
import {
  IconArrowsMaximize,
  IconArrowsMinimize,
  IconBell,
  IconCalendarPlus,
  IconCheck,
  IconInfoCircle,
  IconLink,
  IconMessage,
  IconPencil,
  IconSend,
  IconTag,
  IconTrash,
  IconUser,
  IconX,
} from '@tabler/icons-react';
import { ETIQUETAS_USO_GERAL } from '../../data/quadro-tarefas-defensoria-mocks';
import { etiquetaVisivel, historicoVisivel } from '../../utils/quadro-tarefas-regras';
import CampoEtiquetas from './CampoEtiquetas';
import { iniciais, iniciaisSetor } from './CartaoTarefa';
import EditorMensagem, { MensagemFormatada } from './EditorMensagem';
import EtiquetaTarefa from './EtiquetaTarefa';

const UM_DIA = 86400000;
const ICONES = { envio: IconSend, etiqueta: IconTag, edicao: IconPencil, responsavel: IconUser, comentario: IconMessage, situacao: IconCheck };
const unidade = (n, um, varios) => `há ${n} ${n === 1 ? um : varios}`;

function quando(ev) {
  const min = ev.ts ? Math.floor((Date.now() - ev.ts) / 60000) : (ev.haDias || 0) * 1440;
  if (min < 1) return 'agora';
  if (min < 60) return unidade(min, 'minuto', 'minutos');
  if (min < 1440) return unidade(Math.floor(min / 60), 'hora', 'horas');
  const dias = Math.floor(min / 1440);
  if (dias < 30) return unidade(dias, 'dia', 'dias');
  if (dias < 365) return unidade(Math.floor(dias / 30), 'mês', 'meses');
  return unidade(Math.floor(dias / 365), 'ano', 'anos');
}

const diasParaData = (dias) => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + dias);
  return d;
};
// Arredonda para não errar um dia em mudança de horário.
const dataParaDias = (data) => Math.round((new Date(data).setHours(0, 0, 0, 0) - diasParaData(0).getTime()) / UM_DIA);
const resumo = (texto) => `"${texto.length > 22 ? `${texto.slice(0, 22)}...` : texto}"`;

function Campo({ rotulo, colunas = 1, children }) {
  return (
    <Group
      gap={6}
      px={14}
      py={5}
      wrap="nowrap"
      style={{ gridColumn: `span ${colunas}`, border: '1px solid #f1f3f5', borderRadius: 4, minHeight: 38 }}
    >
      <Text fz={16} fw={700} style={{ flexShrink: 0 }}>
        {rotulo}:
      </Text>
      <Box style={{ flex: 1, minWidth: 0 }} fz={16}>
        {children}
      </Box>
    </Group>
  );
}

/** Espelha a modal de tarefa do sistema atual: o quadro não acrescenta nenhum campo a ela. */
export default function TarefaModal({
  tarefa,
  defensoria,
  outrasDefensorias,
  etiquetasEquipe,
  membros,
  nomePessoa,
  usuario,
  deFora,
  podeEditar,
  podeEtiquetar,
  podeOrganizar,
  onClose,
  onEditar,
  onEtiquetas,
  onAtribuir,
  onEnviar,
  onComentar,
  onInscrever,
  onExcluir,
}) {
  const [telaCheia, setTelaCheia] = useState(false);
  const [titulo, setTitulo] = useState(null);
  const [descricao, setDescricao] = useState(null);
  const [popover, setPopover] = useState(null);

  const visao = deFora ? null : defensoria;
  const criadaEm = tarefa.criadaEm
    ? new Date(tarefa.criadaEm).toLocaleString('pt-BR').replace(',', '')
    : `${diasParaData(-tarefa.criadaHaDias).toLocaleDateString('pt-BR')} 14:05:32`;
  const responsavel = tarefa.responsavelId ? nomePessoa(tarefa.responsavelId) : tarefa.responsavelSetor;
  const alternaPopover = (nome) => setPopover((atual) => (atual === nome ? null : nome));
  const grupos = [
    ...(deFora
      ? []
      : [
          {
            rotulo: defensoria,
            setor: defensoria,
            etiquetas: etiquetasEquipe,
          },
        ]),
    { rotulo: 'Uso geral', setor: null, etiquetas: ETIQUETAS_USO_GERAL },
  ];
  const inscrito = tarefa.inscritos.includes(usuario.id);

  const salvarTitulo = () => {
    const novo = titulo.trim();
    if (novo && novo !== tarefa.titulo) {
      onEditar({ titulo: novo }, 'alterou o título da tarefa', { de: resumo(tarefa.titulo), para: resumo(novo) });
    }
    setTitulo(null);
  };

  return (
    <Modal
      opened
      onClose={onClose}
      withCloseButton={false}
      padding={0}
      radius="sm"
      size="min(1730px, calc(100vw - 40px))"
      fullScreen={telaCheia}
      centered
      yOffset={12}
      aria-label={`Tarefa #${tarefa.numero}`}
      styles={{
        content: { display: 'flex', flexDirection: 'column', overflow: 'hidden', maxHeight: telaCheia ? undefined : 'calc(100dvh - 24px)' },
        body: { display: 'flex', flexDirection: 'column', minHeight: 0, flex: 1 },
      }}
    >
      <Group justify="space-between" wrap="nowrap" px={26} style={{ background: '#373a40', color: '#fff', minHeight: 55, flexShrink: 0 }}>
        <Group gap="md" wrap="nowrap" style={{ minWidth: 0, flex: 1 }}>
          <IconCheck size={24} aria-hidden />
          {titulo === null ? (
            <Text component="h2" m={0} fz={22} fw={400} lh={1.3} truncate>
              Tarefa #{tarefa.numero}: {tarefa.titulo}
            </Text>
          ) : (
            <TextInput
              autoFocus
              aria-label="Título da tarefa"
              style={{ flex: 1, maxWidth: 600 }}
              maxLength={120}
              value={titulo}
              onChange={(e) => setTitulo(e.currentTarget.value)}
              onBlur={salvarTitulo}
              onKeyDown={(e) => {
                if (e.key === 'Enter') salvarTitulo();
              }}
            />
          )}
          {podeEditar && titulo === null && (
            <ActionIcon variant="transparent" c="gray.6" aria-label="Editar título" onClick={() => setTitulo(tarefa.titulo)}>
              <IconPencil size={18} />
            </ActionIcon>
          )}
          <ActionIcon
            variant="transparent"
            c="gray.6"
            aria-label="Copiar link da tarefa"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(`${window.location.origin}/minha-defensoria#tarefa-${tarefa.numero}`);
                notifications.show({ message: 'Link copiado.' });
              } catch {
                notifications.show({ color: 'red', message: 'Não foi possível copiar o link.' });
              }
            }}
          >
            <IconLink size={18} />
          </ActionIcon>
        </Group>
        <Group gap="sm" wrap="nowrap">
          <ActionIcon variant="transparent" c="white" aria-label={telaCheia ? 'Reduzir' : 'Tela cheia'} onClick={() => setTelaCheia((v) => !v)}>
            {telaCheia ? <IconArrowsMinimize size={20} /> : <IconArrowsMaximize size={20} />}
          </ActionIcon>
          <ActionIcon variant="transparent" c="white" aria-label="Fechar tarefa" onClick={onClose}>
            <IconX size={22} />
          </ActionIcon>
        </Group>
      </Group>

      <Box px={20} pt={12} pb={4} style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
        <Box style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6 }} bg="#f8f9fa">
          <Campo rotulo="Criado em">{criadaEm}</Campo>
          <Campo rotulo="Prazo">
            <Popover opened={popover === 'prazo'} onChange={(aberto) => !aberto && setPopover(null)} withinPortal position="bottom-start">
              <Popover.Target>
                {tarefa.prazoDias === null ? (
                  <Button size="compact-sm" leftSection={<IconCalendarPlus size={17} />} disabled={!podeEditar} onClick={() => alternaPopover('prazo')}>
                    Adicionar prazo
                  </Button>
                ) : (
                  <Group gap={4} wrap="nowrap" w="fit-content">
                    <Text fz={16} c={tarefa.prazoDias < 0 && tarefa.situacao !== 'concluida' ? 'red.7' : undefined}>
                      {diasParaData(tarefa.prazoDias).toLocaleDateString('pt-BR')}
                    </Text>
                    {podeEditar && (
                      <ActionIcon variant="light" color="gray" size="sm" aria-label="Alterar prazo" onClick={() => alternaPopover('prazo')}>
                        <IconPencil size={14} />
                      </ActionIcon>
                    )}
                  </Group>
                )}
              </Popover.Target>
              <Popover.Dropdown>
                <DatePicker
                  allowDeselect
                  value={tarefa.prazoDias === null ? null : diasParaData(tarefa.prazoDias)}
                  onChange={(data) => {
                    onEditar({ prazoDias: data ? dataParaDias(data) : null }, data ? 'alterou o prazo da tarefa' : 'retirou o prazo da tarefa');
                    setPopover(null);
                  }}
                />
              </Popover.Dropdown>
            </Popover>
          </Campo>
          <Campo rotulo="Situação">
            <Text span fz={16} c="blue.7">
              {tarefa.situacao === 'concluida' ? 'Concluída' : 'Em andamento'}
            </Text>
          </Campo>
          <Campo rotulo="Autor">{tarefa.autor}</Campo>
          <Campo rotulo="Responsável" colunas={2}>
            <Group gap={8} wrap="nowrap">
              <Avatar size={26} radius="xl" color="blue" variant="filled">
                {tarefa.responsavelId ? iniciais(responsavel) : iniciaisSetor(responsavel)}
              </Avatar>
              <Text fz={16} truncate>
                {responsavel}
              </Text>
              {podeEditar && (
                <Popover opened={popover === 'responsavel'} onChange={(aberto) => !aberto && setPopover(null)} width={420} position="bottom-start" withinPortal>
                  <Popover.Target>
                    <ActionIcon variant="light" color="gray" aria-label="Trocar responsável" onClick={() => alternaPopover('responsavel')}>
                      <IconSend size={17} />
                    </ActionIcon>
                  </Popover.Target>
                  <Popover.Dropdown>
                    <Select
                      label="Enviar para"
                      placeholder="Pessoa ou setor"
                      searchable
                      comboboxProps={{ withinPortal: false }}
                      value={null}
                      data={[
                        ...(podeOrganizar
                          ? [{ group: 'Nesta equipe', items: membros.filter((m) => m.id !== tarefa.responsavelId).map((m) => ({ value: m.id, label: m.nome })) }]
                          : []),
                        {
                          group: 'Setores',
                          items: [...(tarefa.responsavelId ? [defensoria] : []), ...outrasDefensorias].map((nome) => ({ value: nome, label: nome })),
                        },
                      ]}
                      onChange={(valor) => {
                        if (!valor) return;
                        setPopover(null);
                        if (valor === defensoria) onAtribuir(null);
                        else if (outrasDefensorias.includes(valor)) onEnviar(valor);
                        else onAtribuir(valor);
                      }}
                    />
                  </Popover.Dropdown>
                </Popover>
              )}
            </Group>
          </Campo>
          <Campo rotulo="Descrição" colunas={3}>
            {descricao === null ? (
              <Group justify="space-between" wrap="nowrap" align="flex-start">
                <Text fz={16} style={{ whiteSpace: 'pre-wrap' }}>
                  {tarefa.descricao}
                </Text>
                {podeEditar && (
                  <ActionIcon variant="light" color="gray" size="sm" aria-label="Editar descrição" onClick={() => setDescricao(tarefa.descricao)}>
                    <IconPencil size={15} />
                  </ActionIcon>
                )}
              </Group>
            ) : (
              <Stack gap={6}>
                <Textarea aria-label="Descrição" autosize minRows={2} value={descricao} onChange={(e) => setDescricao(e.currentTarget.value)} />
                <Group justify="flex-end" gap="xs">
                  <Button size="xs" variant="default" onClick={() => setDescricao(null)}>
                    Cancelar
                  </Button>
                  <Button
                    size="xs"
                    onClick={() => {
                      if (descricao !== tarefa.descricao) {
                        onEditar({ descricao }, 'alterou a descrição da tarefa', { dica: `Antes: ${tarefa.descricao || '(vazia)'}` });
                      }
                      setDescricao(null);
                    }}
                  >
                    Salvar
                  </Button>
                </Group>
              </Stack>
            )}
          </Campo>
        </Box>

        <Box my={8}>
          <CampoEtiquetas
            grupos={grupos}
            selecionadas={tarefa.etiquetas.filter((id) => etiquetaVisivel(id, visao))}
            editavel={podeEtiquetar}
            onChange={onEtiquetas}
          />
        </Box>

        <Stack gap={7} pt={8} pb={8} role="list" aria-label="Histórico da tarefa" style={{ borderTop: '1px dotted #ced4da' }}>
          {historicoVisivel(tarefa, visao).map((ev) => {
            const Icone = ICONES[ev.tipo] || IconPencil;
            return (
              <Group
                key={ev.id}
                role="listitem"
                wrap="nowrap"
                justify="space-between"
                px={12}
                style={{
                  minHeight: 50,
                  border: '1px dotted #b6c8d9',
                  borderRadius: 4,
                  background: ev.tipo === 'envio' ? '#e0eef1' : ev.tipo === 'comentario' ? '#fff' : '#e1ecf7',
                }}
              >
                <Group gap="lg" wrap="nowrap" style={{ minWidth: 0 }}>
                  <Icone size={22} color={ev.tipo === 'envio' ? '#0c8599' : '#1c7ed6'} style={{ flexShrink: 0 }} aria-hidden />
                  <Box>
                    <Group gap={8}>
                      <Text fz={16}>
                        <b>{ev.autor}</b> {ev.texto} {ev.destaque && <b>{ev.destaque}</b>}
                        {ev.de && (
                          <>
                            de <b>{ev.de}</b> para <b>{ev.para}</b>.
                          </>
                        )}
                      </Text>
                      {ev.rotulos?.map((r) => (
                        <EtiquetaTarefa key={r.nome} {...r} maiuscula />
                      ))}
                      {ev.dica && (
                        <Tooltip label={ev.dica} multiline maw={400} withArrow>
                          <IconInfoCircle size={18} tabIndex={0} aria-label={ev.dica} />
                        </Tooltip>
                      )}
                    </Group>
                    {ev.html && <MensagemFormatada html={ev.html} />}
                  </Box>
                </Group>
                <Text fz={14} c="dimmed" style={{ flexShrink: 0 }}>
                  {quando(ev)}
                </Text>
              </Group>
            );
          })}
        </Stack>
        <EditorMensagem onEnviar={onComentar} />
      </Box>

      <Group justify="space-between" px={20} py={12} style={{ flexShrink: 0 }}>
        <Popover opened={popover === 'excluir'} onChange={(aberto) => !aberto && setPopover(null)} position="top-start" withinPortal>
          <Popover.Target>
            <Button size="md" color="red" disabled={!podeEditar || !podeOrganizar} leftSection={<IconTrash size={22} />} onClick={() => alternaPopover('excluir')}>
              Excluir tarefa
            </Button>
          </Popover.Target>
          <Popover.Dropdown>
            <Text size="sm" mb="xs">
              Excluir definitivamente esta tarefa?
            </Text>
            <Group justify="flex-end" gap="xs">
              <Button size="xs" variant="default" onClick={() => setPopover(null)}>
                Cancelar
              </Button>
              <Button size="xs" color="red" onClick={onExcluir}>
                Confirmar exclusão
              </Button>
            </Group>
          </Popover.Dropdown>
        </Popover>
        <Group gap="lg">
          <Popover opened={popover === 'inscritos'} onChange={(aberto) => !aberto && setPopover(null)} position="top-end" withinPortal>
            <Popover.Target>
              <Button size="md" leftSection={<IconBell size={22} />} onClick={() => alternaPopover('inscritos')}>
                Inscritos
              </Button>
            </Popover.Target>
            <Popover.Dropdown>
              <Stack gap="xs">
                {tarefa.inscritos.length === 0 && (
                  <Text size="sm" c="dimmed">
                    Ninguém inscrito.
                  </Text>
                )}
                {tarefa.inscritos.map((id) => (
                  <Text key={id} size="sm">
                    {nomePessoa(id)}
                  </Text>
                ))}
                <Switch label="Receber notificações" checked={inscrito} onChange={onInscrever} />
              </Stack>
            </Popover.Dropdown>
          </Popover>
          <Button size="md" color="#495057" onClick={onClose}>
            Fechar
          </Button>
        </Group>
      </Group>
    </Modal>
  );
}
