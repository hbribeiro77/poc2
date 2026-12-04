'use client';

import { Box, Tooltip } from '@mantine/core';

/** Pílula colorida da etiqueta; o setor dono aparece só no hint. */
export default function EtiquetaTarefa({ nome, cor, setor, maiuscula = false }) {
  return (
    <Tooltip label={setor} disabled={!setor} withArrow multiline maw={320}>
      <Box
        component="span"
        style={{
          display: 'inline-block',
          padding: '0 10px',
          borderRadius: 999,
          background: cor,
          color: '#fff',
          fontSize: 11,
          fontWeight: 700,
          lineHeight: '20px',
          textTransform: maiuscula ? 'uppercase' : 'none',
        }}
      >
        {nome}
      </Box>
    </Tooltip>
  );
}
