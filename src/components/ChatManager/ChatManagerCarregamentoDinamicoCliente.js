'use client';

import dynamic from 'next/dynamic';

/** Chat flutuante em chunk separado — mesmo padrão do Facilitador. */
const ChatManager = dynamic(() => import('./ChatManager'), {
  ssr: false,
  loading: () => null,
});

export default function ChatManagerCarregamentoDinamicoCliente() {
  return <ChatManager />;
}
