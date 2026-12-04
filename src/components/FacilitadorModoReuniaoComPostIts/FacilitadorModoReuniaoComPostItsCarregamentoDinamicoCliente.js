'use client';

import dynamic from 'next/dynamic';

/**
 * Carrega o Facilitador (html2canvas / post-its) só no cliente e em chunk separado,
 * para o hub e as rotas não pagarem esse JS no first paint.
 * loading: null — sem placeholder visual (botão aparece quando o chunk chega).
 */
const FacilitadorModoReuniaoComPostIts = dynamic(
  () => import('./FacilitadorModoReuniaoComPostIts'),
  { ssr: false, loading: () => null }
);

export default function FacilitadorModoReuniaoComPostItsCarregamentoDinamicoCliente(props) {
  return <FacilitadorModoReuniaoComPostIts {...props} />;
}
