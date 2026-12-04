'use client';

import '@mantine/tiptap/styles.css';
import { useState } from 'react';
import { Box, Button, Group, Popover, UnstyledButton } from '@mantine/core';
import { Link, RichTextEditor } from '@mantine/tiptap';
import { Mark, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';

const EMOJIS = ['😀', '👍', '👏', '🙏', '✅', '⚠️', '📌', '📄', '⏰', '🎉'];

/** Sublinhado mínimo: a extensão oficial não está instalada no projeto. */
const Sublinhado = Mark.create({
  name: 'underline',
  parseHTML: () => [{ tag: 'u' }],
  renderHTML: () => ['u', 0],
  addCommands() {
    return { toggleUnderline: () => ({ commands }) => commands.toggleMark(this.name) };
  },
});

const extensions = [StarterKit, Sublinhado, Link];

/** Comentário do histórico: o esquema do tiptap descarta qualquer HTML fora das extensões. */
export function MensagemFormatada({ html }) {
  const editor = useEditor({ extensions, content: html, editable: false, immediatelyRender: false });
  return (
    <RichTextEditor editor={editor} style={{ border: 0 }}>
      <RichTextEditor.Content style={{ background: 'transparent' }} />
    </RichTextEditor>
  );
}

export default function EditorMensagem({ onEnviar }) {
  const [vazio, setVazio] = useState(true);
  const editor = useEditor({
    extensions,
    immediatelyRender: false,
    onUpdate: ({ editor: e }) => setVazio(!e.getText().trim()),
    editorProps: { attributes: { 'aria-label': 'Mensagem' } },
  });

  return (
    <RichTextEditor editor={editor}>
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
          <RichTextEditor.Underline />
          <RichTextEditor.Strikethrough />
          <RichTextEditor.ClearFormatting />
        </RichTextEditor.ControlsGroup>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.H1 />
          <RichTextEditor.H2 />
          <RichTextEditor.H3 />
          <RichTextEditor.H4 />
        </RichTextEditor.ControlsGroup>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.BulletList />
          <RichTextEditor.OrderedList />
        </RichTextEditor.ControlsGroup>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Link />
          <RichTextEditor.Unlink />
        </RichTextEditor.ControlsGroup>
        <Popover position="top">
          <Popover.Target>
            <UnstyledButton aria-label="Inserir emoji" fz={18}>
              😀
            </UnstyledButton>
          </Popover.Target>
          <Popover.Dropdown>
            <Group gap={6} maw={180}>
              {EMOJIS.map((emoji) => (
                <UnstyledButton key={emoji} fz={20} aria-label={emoji} onClick={() => editor?.chain().focus().insertContent(emoji).run()}>
                  {emoji}
                </UnstyledButton>
              ))}
            </Group>
          </Popover.Dropdown>
        </Popover>
      </RichTextEditor.Toolbar>
      <Box pos="relative">
        {vazio && (
          <Box pos="absolute" top={14} left={18} c="dimmed" fz={14} style={{ pointerEvents: 'none', zIndex: 1 }}>
            Escreva uma mensagem...
          </Box>
        )}
        <RichTextEditor.Content mih={50} />
      </Box>
      {!vazio && (
        <Group justify="flex-end" p="xs">
          <Button
            size="xs"
            onClick={() => {
              onEnviar(editor.getHTML());
              editor.commands.clearContent(true);
              setVazio(true);
            }}
          >
            Enviar mensagem
          </Button>
        </Group>
      )}
    </RichTextEditor>
  );
}
