'use client';

import { useState } from 'react';
import { ActionIcon, Alert, Badge, Box, Button, Group, Menu, Modal, ScrollArea, Select, Stack, Switch, Text, Tooltip } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconDotsVertical, IconInfoCircle, IconPlus } from '@tabler/icons-react';
import { ETIQUETAS_USO_GERAL, criaTarefaSimulada } from '../../data/quadro-tarefas-defensoria-mocks';
import {
  SEM_ETIQUETAS,
  colunasDoQuadro,
  definirEtiquetas,
  moverEntreColunas,
  novoEvento,
  setorDaEtiqueta,
  tarefaEhDoSetor,
  tarefaEstaNaColuna,
  tarefaEstaNoQuadro,
} from '../../utils/quadro-tarefas-regras';
import { PainelSecaoMinhaDefensoria } from '../MinhaDefensoriaNavegacaoSecoesEmCartoesComIconesEBadge/MinhaDefensoriaNavegacaoSecoesEmCartoesComIconeEBadge';
import CartaoTarefa from './CartaoTarefa';
import ConfigurarQuadroModal from './ConfigurarQuadroModal';
import TarefaModal from './TarefaModal';

const ESTILO_BOTAO_BARRA = { root: { background: '#24523f', border: '1px solid #fff', color: '#fff' } };
const DO_SETOR = '__setor__';
const OUTRO_SETOR = '__outro_setor__';
const SETOR_VAZIO = { etiquetas: [], quadros: [] };

export default function QuadroTarefasDefensoria({
  secao,
  estado,
  alterarEstado,
  restaurarDemonstracao,
  defensoria,
  outrasDefensorias,
  membros,
  nomePessoa,
  usuario,
  ehGerente,
  ehOrganizador,
}) {
  const { etiquetas, quadros, quadroAtivo } = estado.setores[defensoria] || SETOR_VAZIO;
  const quadro = quadros.find((q) => q.id === quadroAtivo) || quadros[0];
  const podeOrganizar = ehGerente || ehOrganizador;
  const tarefasDoSetor = estado.tarefas.filter((t) => t.situacao !== 'concluida' && tarefaEhDoSetor(t, defensoria));

  const [soMinhas, setSoMinhas] = useState(false);
  const [filtroResponsavel, setFiltroResponsavel] = useState(null);
  const [filtroPrazo, setFiltroPrazo] = useState(null);
  const [filtroEtiqueta, setFiltroEtiqueta] = useState(null);
  const [abertaId, setAbertaId] = useState(null);
  const [deFora, setDeFora] = useState(false);
  /** Rascunho do quadro em criação, edição ou duplicação. */
  const [configurando, setConfigurando] = useState(null);
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  /** { id, de }: o mesmo cartão pode estar em mais de uma coluna. */
  const [arrastando, setArrastando] = useState(null);
  const [etapaSobre, setEtapaSobre] = useState(null);

  const ehResponsavel = (t) => t.responsavelSetor === defensoria;
  const podeMover = (t) => podeOrganizar || (ehResponsavel(t) && t.responsavelId === usuario.id);
  const podeVerDados = (t) => !t.sigilosa || ehGerente || t.responsavelId === usuario.id;
  const naColuna = (t, colunaId) => tarefaEstaNaColuna(t, quadro, colunaId);

  const alterarSetor = (atualiza) =>
    alterarEstado((e) => ({
      ...e,
      setores: { ...e.setores, [defensoria]: atualiza(e.setores[defensoria] || SETOR_VAZIO) },
    }));
  const alterarTarefa = (id, atualiza) =>
    alterarEstado((e) => ({ ...e, tarefas: e.tarefas.map((t) => (t.id === id ? atualiza(t) : t)) }));
  const comEvento = (t, campos, ...eventos) => ({ ...t, ...campos, historico: [...t.historico, ...eventos] });

  /** Um evento por etiqueta; os de setor só o próprio setor vê. */
  const eventosDeEtiquetas = (antes, depois) => {
    const evento = (id, verbo) => {
      const setor = setorDaEtiqueta(id);
      const conhecidas = setor ? estado.setores[setor]?.etiquetas || [] : ETIQUETAS_USO_GERAL;
      const etiqueta = conhecidas.find((e) => e.id === id);
      return etiqueta
        ? [
            novoEvento('etiqueta', usuario.nome, `${verbo} a etiqueta`, {
              rotulos: [{ nome: etiqueta.nome, cor: etiqueta.cor, setor: setor || undefined }],
              interno: setor || undefined,
            }),
          ]
        : [];
    };
    return [
      ...antes.filter((id) => !depois.includes(id)).flatMap((id) => evento(id, 'removeu')),
      ...depois.filter((id) => !antes.includes(id)).flatMap((id) => evento(id, 'adicionou')),
    ];
  };

  /** Grava e, se o cartão mudou de lugar neste quadro, leva ao fim da coluna. */
  const gravarEtiquetas = (t, depois) => {
    const nova = { ...t, etiquetas: depois };
    const mudouDeLugar = quadro.colunas.some((id) => naColuna(t, id) !== naColuna(nova, id));
    const atualizada = comEvento(
      nova,
      { diasNaEtapa: mudouDeLugar ? { ...t.diasNaEtapa, [quadro.id]: 0 } : t.diasNaEtapa },
      ...eventosDeEtiquetas(t.etiquetas, depois)
    );
    if (mudouDeLugar) alterarEstado((e) => ({ ...e, tarefas: [...e.tarefas.filter((x) => x.id !== t.id), atualizada] }));
    else alterarTarefa(t.id, () => atualizada);
  };

  const mover = (id, de, para) => {
    const t = tarefasDoSetor.find((x) => x.id === id);
    if (!t || de === para || !podeMover(t)) return;
    gravarEtiquetas(t, moverEntreColunas(t, quadro, de, para));
  };

  const atribuir = (id, responsavelId) =>
    alterarTarefa(id, (t) =>
      comEvento(
        t,
        { responsavelId },
        novoEvento('responsavel', usuario.nome, responsavelId ? 'atribuiu a tarefa a' : 'devolveu a tarefa a', {
          destaque: responsavelId ? nomePessoa(responsavelId) : defensoria,
        })
      )
    );

  const enviar = (t, destino) => {
    const enviada = { ...t, responsavelSetor: destino, responsavelId: null };
    alterarTarefa(t.id, () => comEvento(enviada, {}, novoEvento('envio', usuario.nome, 'enviou a tarefa para', { destaque: destino })));
    notifications.show({
      color: 'teal',
      title: 'Tarefa enviada',
      message: tarefaEhDoSetor(enviada, defensoria) ? 'Ela continua aqui pelas etiquetas do setor.' : destino,
    });
  };

  const salvarQuadro = (salvo, novasEtiquetas) => {
    const excluidas = etiquetas.filter((e) => !novasEtiquetas.some((n) => n.id === e.id)).map((e) => e.id);
    const semExcluidas = (ids) => ids.filter((id) => !excluidas.includes(id));
    alterarSetor((s) => ({
      etiquetas: novasEtiquetas,
      quadroAtivo: salvo.id,
      quadros: (s.quadros.some((q) => q.id === salvo.id) ? s.quadros.map((q) => (q.id === salvo.id ? salvo : q)) : [...s.quadros, salvo]).map(
        (q) => ({
          ...q,
          etiquetaId: excluidas.includes(q.etiquetaId) ? null : q.etiquetaId,
          colunas: semExcluidas(q.colunas),
        })
      ),
    }));
    if (excluidas.length > 0) {
      alterarEstado((e) => ({ ...e, tarefas: e.tarefas.map((t) => ({ ...t, etiquetas: semExcluidas(t.etiquetas) })) }));
    }
    setConfigurando(null);
  };

  const novoQuadro = (base) => ({
    titulo: base ? 'Duplicar quadro' : 'Novo quadro',
    inicial: {
      id: `quadro-${Date.now()}`,
      nome: base ? `${base.nome} (cópia)` : '',
      etiquetaId: base ? base.etiquetaId : null,
      colunas: base ? base.colunas : [SEM_ETIQUETAS],
    },
  });

  const simularTarefa = () => {
    const nova = criaTarefaSimulada(defensoria, estado.tarefas.length, Number(String(Date.now()).slice(-6)));
    alterarEstado((e) => ({ ...e, tarefas: [...e.tarefas, nova] }));
    notifications.show({ color: 'teal', title: 'Nova tarefa recebida', message: nova.titulo });
  };

  const barra = (
    <Group gap={8}>
      {quadro && (
        <Select
          aria-label="Quadro"
          w={210}
          allowDeselect={false}
          searchable={quadros.length > 7}
          value={quadro.id}
          data={quadros.map((q) => ({ value: q.id, label: q.nome }))}
          onChange={(id) => id && alterarSetor((s) => ({ ...s, quadroAtivo: id }))}
        />
      )}
      {podeOrganizar && quadro && (
        <>
          <Button leftSection={<IconPlus size={16} />} styles={ESTILO_BOTAO_BARRA} onClick={() => setConfigurando(novoQuadro())}>
            Novo quadro
          </Button>
          <Button styles={ESTILO_BOTAO_BARRA} onClick={() => setConfigurando({ titulo: 'Configurar quadro', inicial: quadro })}>
            Configurar quadro
          </Button>
        </>
      )}
      <Menu position="bottom-end" withinPortal>
        <Menu.Target>
          <ActionIcon variant="transparent" c="white" size="lg" aria-label="Mais opções do quadro">
            <IconDotsVertical size={20} />
          </ActionIcon>
        </Menu.Target>
        <Menu.Dropdown>
          {quadro && podeOrganizar && (
            <>
              <Menu.Item onClick={() => setConfigurando(novoQuadro(quadro))}>Duplicar quadro</Menu.Item>
              <Menu.Item color="red" onClick={() => setConfirmandoExclusao(true)}>
                Excluir quadro
              </Menu.Item>
              <Menu.Divider />
            </>
          )}
          <Menu.Label>Demonstração (PoC)</Menu.Label>
          <Menu.Item onClick={simularTarefa}>Simular tarefa recebida</Menu.Item>
          <Menu.Item onClick={() => setDeFora((v) => !v)}>
            {deFora ? 'Voltar à visão da equipe' : 'Abrir tarefas como outro setor'}
          </Menu.Item>
          <Menu.Item onClick={restaurarDemonstracao}>Restaurar dados de demonstração</Menu.Item>
        </Menu.Dropdown>
      </Menu>
    </Group>
  );

  const modalConfigurar = configurando && (
    <ConfigurarQuadroModal
      titulo={configurando.titulo}
      setor={defensoria}
      inicial={configurando.inicial}
      etiquetas={etiquetas}
      outrosQuadros={quadros.filter((q) => q.id !== configurando.inicial.id)}
      tarefas={tarefasDoSetor}
      onClose={() => setConfigurando(null)}
      onSalvar={salvarQuadro}
    />
  );

  if (!quadro) {
    return (
      <PainelSecaoMinhaDefensoria secao={secao} acao={barra}>
        {podeOrganizar ? (
          <Stack align="center" gap="sm" py="xl">
            <Text fw={700} fz={18}>
              Nenhum quadro criado
            </Text>
            <Text size="sm" c="dimmed" ta="center" maw={520}>
              Crie quantos quadros o setor precisar. Você escolhe as etiquetas que serão as colunas de cada um.
              {tarefasDoSetor.length > 0 && ` Há ${tarefasDoSetor.length} tarefa(s) no setor.`}
            </Text>
            <Button color="#2f6f5b" leftSection={<IconPlus size={16} />} onClick={() => setConfigurando(novoQuadro())}>
              Criar quadro
            </Button>
          </Stack>
        ) : (
          <Alert color="gray" icon={<IconInfoCircle size={18} />} title="Nenhum quadro criado">
            Quem tem a função Gerente de Defensoria ou Organizador de quadro pode criar quadros.
          </Alert>
        )}
        {modalConfigurar}
      </PainelSecaoMinhaDefensoria>
    );
  }

  const etapas = colunasDoQuadro(quadro, etiquetas);
  const tarefas = tarefasDoSetor.filter((t) => tarefaEstaNoQuadro(t, quadro));
  // A etiqueta filtrada pode ter sido excluída.
  const etiquetaAtiva = [...etiquetas, ...ETIQUETAS_USO_GERAL].some((e) => e.id === filtroEtiqueta) ? filtroEtiqueta : null;
  const visiveis = tarefas.filter(
    (t) =>
      (!soMinhas || t.responsavelId === usuario.id) &&
      (!filtroResponsavel || (!ehResponsavel(t) ? OUTRO_SETOR : t.responsavelId || DO_SETOR) === filtroResponsavel) &&
      // Sem acesso aos dados, o filtro não pode revelar a etiqueta.
      (!etiquetaAtiva || (podeVerDados(t) && t.etiquetas.includes(etiquetaAtiva))) &&
      (!filtroPrazo ||
        (filtroPrazo === 'sem'
          ? t.prazoDias === null
          : t.prazoDias !== null && (filtroPrazo === 'vencidas' ? t.prazoDias < 0 : t.prazoDias >= 0 && t.prazoDias <= 7)))
  );
  const filtrando = soMinhas || filtroResponsavel || filtroPrazo || etiquetaAtiva;
  const tarefaAberta = tarefasDoSetor.find((t) => t.id === abertaId && podeVerDados(t));

  return (
    <PainelSecaoMinhaDefensoria secao={secao} acao={barra}>
      <Group mb="md" gap="md">
        <Switch
          label="Só as minhas"
          color="teal"
          checked={soMinhas}
          onChange={(e) => {
            setSoMinhas(e.currentTarget.checked);
            setFiltroResponsavel(null);
          }}
        />
        <Select
          aria-label="Filtrar por responsável"
          placeholder="Responsável"
          clearable
          searchable
          w={220}
          disabled={soMinhas}
          value={filtroResponsavel}
          onChange={setFiltroResponsavel}
          data={[
            { value: DO_SETOR, label: 'Com o setor' },
            { value: OUTRO_SETOR, label: 'Com outro setor' },
            ...membros.map((m) => ({ value: m.id, label: m.nome })),
          ]}
        />
        <Select
          aria-label="Filtrar por etiqueta"
          placeholder="Etiqueta"
          clearable
          searchable
          w={200}
          value={etiquetaAtiva}
          onChange={setFiltroEtiqueta}
          data={[
            { group: 'Do setor', items: etiquetas.map((e) => ({ value: e.id, label: e.nome })) },
            { group: 'Uso geral', items: ETIQUETAS_USO_GERAL.map((e) => ({ value: e.id, label: e.nome })) },
          ].filter((g) => g.items.length > 0)}
        />
        <Select
          aria-label="Filtrar por prazo"
          placeholder="Prazo"
          clearable
          w={170}
          value={filtroPrazo}
          onChange={setFiltroPrazo}
          data={[
            { value: 'vencidas', label: 'Vencidas' },
            { value: 'semana', label: 'Próximos 7 dias' },
            { value: 'sem', label: 'Sem prazo' },
          ]}
        />
        {!podeOrganizar && (
          <Tooltip
            multiline
            w={260}
            withArrow
            events={{ hover: true, focus: true, touch: true }}
            label="Você pode assumir tarefas do setor e mover as suas. Para criar quadros ou distribuir, é preciso ser Gerente de Defensoria ou Organizador de quadro."
          >
            <Badge tabIndex={0} variant="light" color="gray" tt="none" leftSection={<IconInfoCircle size={13} />}>
              O que posso fazer?
            </Badge>
          </Tooltip>
        )}
      </Group>

      {deFora && (
        <Alert color="orange" mb="md" p="xs" withCloseButton closeButtonLabel="Voltar à visão da equipe" onClose={() => setDeFora(false)}>
          Demonstração: as tarefas abrem como um outro setor as veria, sem as etiquetas desta equipe.
        </Alert>
      )}

      {etapas.length === 0 && (
        <Text size="sm" c="dimmed" ta="center" py="xl">
          Este quadro não tem colunas.{podeOrganizar && ' Escolha-as em “Configurar quadro”.'}
        </Text>
      )}
      <ScrollArea type="auto" offsetScrollbars="x">
        <Group align="stretch" wrap="nowrap" gap="sm">
          {etapas.map((etapa) => {
            const daEtapa = visiveis.filter((t) => naColuna(t, etapa.id));
            const total = tarefas.filter((t) => naColuna(t, etapa.id)).length;
            const destacada = arrastando && etapaSobre === etapa.id;
            return (
              <Box
                key={etapa.id}
                component="section"
                aria-label={`Etapa ${etapa.nome}`}
                onDragOver={(e) => {
                  if (!arrastando) return;
                  e.preventDefault();
                  if (etapaSobre !== etapa.id) setEtapaSobre(etapa.id);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (arrastando) mover(arrastando.id, arrastando.de, etapa.id);
                  setArrastando(null);
                  setEtapaSobre(null);
                }}
                style={{
                  flex: '1 0 220px',
                  width: 220,
                  minHeight: 240,
                  background: destacada ? '#e6fcf5' : '#f8f9fa',
                  outline: destacada ? '2px dashed #2f6f5b' : 'none',
                  outlineOffset: -2,
                  boxShadow: `inset 0 4px 0 ${etapa.cor}, inset 0 0 0 1px #e9ecef`,
                  borderRadius: 10,
                  padding: '14px 10px 10px',
                }}
              >
                <Group justify="space-between" wrap="nowrap" mb={10}>
                  <Text fw={700} fz={15} c="#495057" style={{ overflowWrap: 'anywhere' }}>
                    {etapa.nome}
                  </Text>
                  <Badge variant="light" color="gray" tt="none" style={{ flexShrink: 0 }}>
                    {filtrando ? `${daEtapa.length} de ${total}` : total}
                  </Badge>
                </Group>
                <Stack gap={8}>
                  {daEtapa.map((t) => (
                    <CartaoTarefa
                      key={t.id}
                      tarefa={t}
                      defensoria={defensoria}
                      colunaId={etapa.id}
                      diasNaEtapa={t.diasNaEtapa[quadro.id] ?? t.diasNaEtapa.padrao}
                      etapas={etapas}
                      etiquetasEquipe={etiquetas.filter((e) => e.id !== etapa.id && e.id !== quadro.etiquetaId)}
                      membros={membros}
                      nomeResponsavel={t.responsavelId ? nomePessoa(t.responsavelId) : ''}
                      podeMover={podeMover(t)}
                      podeDistribuir={podeOrganizar && ehResponsavel(t)}
                      podeVerDados={podeVerDados(t)}
                      emArraste={arrastando?.id === t.id && arrastando.de === etapa.id}
                      onAbrir={() => setAbertaId(t.id)}
                      onMover={(para) => mover(t.id, etapa.id, para)}
                      onAtribuir={(responsavelId) => atribuir(t.id, responsavelId)}
                      onAssumir={() =>
                        alterarTarefa(t.id, (x) =>
                          comEvento(x, { responsavelId: usuario.id }, novoEvento('responsavel', usuario.nome, 'assumiu a tarefa'))
                        )
                      }
                      onArrastar={() => setArrastando({ id: t.id, de: etapa.id })}
                      onSoltar={() => {
                        setArrastando(null);
                        setEtapaSobre(null);
                      }}
                    />
                  ))}
                  {daEtapa.length === 0 && (
                    <Text size="sm" c="dimmed" ta="center" py="lg">
                      {filtrando && total > 0 ? 'Nenhuma tarefa com este filtro' : 'Nenhuma tarefa'}
                    </Text>
                  )}
                </Stack>
              </Box>
            );
          })}
        </Group>
      </ScrollArea>

      {tarefaAberta && (
        <TarefaModal
          key={tarefaAberta.id}
          tarefa={tarefaAberta}
          defensoria={defensoria}
          outrasDefensorias={outrasDefensorias}
          etiquetasEquipe={etiquetas}
          membros={membros}
          nomePessoa={nomePessoa}
          usuario={usuario}
          deFora={deFora}
          podeEditar={!deFora && ehResponsavel(tarefaAberta) && podeMover(tarefaAberta)}
          podeEtiquetar={!deFora && podeMover(tarefaAberta)}
          podeOrganizar={podeOrganizar}
          onClose={() => setAbertaId(null)}
          onEditar={(campos, texto, extras) =>
            alterarTarefa(tarefaAberta.id, (t) => comEvento(t, campos, novoEvento('edicao', usuario.nome, texto, extras)))
          }
          onEtiquetas={(ids) => gravarEtiquetas(tarefaAberta, definirEtiquetas(tarefaAberta, defensoria, ids))}
          onAtribuir={(id) => atribuir(tarefaAberta.id, id)}
          onEnviar={(destino) => enviar(tarefaAberta, destino)}
          onComentar={(html) =>
            alterarTarefa(tarefaAberta.id, (t) => comEvento(t, {}, novoEvento('comentario', usuario.nome, 'escreveu:', { html })))
          }
          onInscrever={() =>
            alterarTarefa(tarefaAberta.id, (t) => ({
              ...t,
              inscritos: t.inscritos.includes(usuario.id) ? t.inscritos.filter((id) => id !== usuario.id) : [...t.inscritos, usuario.id],
            }))
          }
          onExcluir={() => {
            alterarEstado((e) => ({ ...e, tarefas: e.tarefas.filter((t) => t.id !== tarefaAberta.id) }));
            setAbertaId(null);
          }}
        />
      )}

      {modalConfigurar}

      <Modal
        opened={confirmandoExclusao}
        onClose={() => setConfirmandoExclusao(false)}
        title={<Text component="span" fw={700}>Excluir o quadro “{quadro.nome}”?</Text>}
        centered
      >
        <Text size="sm">As tarefas e as etiquetas do setor são mantidas.</Text>
        <Group justify="flex-end" mt="lg">
          <Button variant="default" onClick={() => setConfirmandoExclusao(false)}>
            Cancelar
          </Button>
          <Button
            color="red"
            onClick={() => {
              alterarSetor((s) => ({ ...s, quadros: s.quadros.filter((q) => q.id !== quadro.id) }));
              setConfirmandoExclusao(false);
            }}
          >
            Excluir quadro
          </Button>
        </Group>
      </Modal>
    </PainelSecaoMinhaDefensoria>
  );
}
