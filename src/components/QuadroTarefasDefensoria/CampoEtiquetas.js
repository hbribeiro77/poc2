'use client';

import { useState } from 'react';
import { CloseButton, ColorSwatch, Combobox, Group, Pill, PillsInput, Text, Tooltip, useCombobox } from '@mantine/core';
import { IconCheck, IconTag } from '@tabler/icons-react';

/** Campo de etiquetas com a cor de cada uma; `grupos` = [{ rotulo, setor, etiquetas }]. */
export default function CampoEtiquetas({ grupos, selecionadas, editavel, onChange }) {
  const [busca, setBusca] = useState('');
  const combobox = useCombobox({ onDropdownClose: () => combobox.resetSelectedOption() });
  const todas = grupos.flatMap((g) => g.etiquetas.map((e) => ({ ...e, setor: g.setor })));
  const visiveis = selecionadas.map((id) => todas.find((e) => e.id === id)).filter(Boolean);
  const alterna = (id) => onChange(selecionadas.includes(id) ? selecionadas.filter((x) => x !== id) : [...selecionadas, id]);

  const opcoes = grupos
    .map((g) => ({ ...g, etiquetas: g.etiquetas.filter((e) => e.nome.toLowerCase().includes(busca.trim().toLowerCase())) }))
    .filter((g) => g.etiquetas.length > 0);

  return (
    <Combobox
      store={combobox}
      withinPortal
      onOptionSubmit={(id) => {
        alterna(id);
        setBusca('');
      }}
    >
      <Combobox.DropdownTarget>
        <PillsInput
          leftSection={<IconTag size={22} color="#868e96" aria-hidden />}
          rightSection={editavel ? <Combobox.Chevron /> : null}
          leftSectionWidth={42}
          onClick={() => editavel && combobox.openDropdown()}
          styles={{ input: { minHeight: 44, display: 'flex', alignItems: 'center' } }}
        >
          <Pill.Group>
            {visiveis.map((e) => (
              <Tooltip key={e.id} label={e.setor} disabled={!e.setor} withArrow multiline maw={320}>
              <Group
                gap={6}
                wrap="nowrap"
                px={6}
                style={{ border: '1px solid #ced4da', borderRadius: 4, background: '#fff', minHeight: 28 }}
              >
                <ColorSwatch color={e.cor} size={14} radius={3} withShadow={false} />
                <Text fz={14} lh={1}>
                  {e.nome}
                </Text>
                {editavel && (
                  <CloseButton
                    size="xs"
                    c="dark"
                    aria-label={`Remover etiqueta ${e.nome}`}
                    onClick={(ev) => {
                      ev.stopPropagation();
                      alterna(e.id);
                    }}
                  />
                )}
              </Group>
              </Tooltip>
            ))}
            {editavel && (
              <Combobox.EventsTarget>
                <PillsInput.Field
                  aria-label="Etiquetas"
                  value={busca}
                  onFocus={() => combobox.openDropdown()}
                  onBlur={() => combobox.closeDropdown()}
                  onChange={(e) => {
                    setBusca(e.currentTarget.value);
                    combobox.openDropdown();
                  }}
                />
              </Combobox.EventsTarget>
            )}
          </Pill.Group>
        </PillsInput>
      </Combobox.DropdownTarget>
      <Combobox.Dropdown>
        <Combobox.Options mah={260} style={{ overflowY: 'auto' }}>
          {opcoes.map((g) => (
            <Combobox.Group key={g.rotulo} label={g.rotulo}>
              {g.etiquetas.map((e) => (
                <Combobox.Option key={e.id} value={e.id} active={selecionadas.includes(e.id)}>
                  <Group gap="xs">
                    <ColorSwatch color={e.cor} size={14} radius={3} withShadow={false} />
                    <span>{e.nome}</span>
                    {selecionadas.includes(e.id) && <IconCheck size={14} aria-label="selecionada" />}
                  </Group>
                </Combobox.Option>
              ))}
            </Combobox.Group>
          ))}
          {opcoes.length === 0 && <Combobox.Empty>Nenhuma etiqueta encontrada</Combobox.Empty>}
        </Combobox.Options>
      </Combobox.Dropdown>
    </Combobox>
  );
}
