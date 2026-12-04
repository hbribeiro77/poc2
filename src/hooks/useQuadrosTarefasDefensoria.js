'use client';

import { useCallback, useEffect, useState } from 'react';
import { ESTADO_INICIAL } from '../data/quadro-tarefas-defensoria-mocks';

const CHAVE_STORAGE = 'poc-quadros-tarefas-defensoria-v7';

/** Etiquetas e quadros por setor, mais as tarefas de todos, persistidos só neste navegador (PoC). */
export function useQuadrosTarefasDefensoria() {
  const [estado, setEstado] = useState(ESTADO_INICIAL);

  useEffect(() => {
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE_STORAGE));
      if (salvo?.setores && Array.isArray(salvo.tarefas)) setEstado(salvo);
    } catch {
      // Storage indisponível ou corrompido: segue com os dados de demonstração.
    }
  }, []);

  // Só grava depois de uma alteração do usuário, nunca o estado inicial.
  useEffect(() => {
    if (estado === ESTADO_INICIAL) return;
    try {
      localStorage.setItem(CHAVE_STORAGE, JSON.stringify(estado));
    } catch {
      // Sem persistência, o quadro continua funcionando em memória.
    }
  }, [estado]);

  const restaurarDemonstracao = useCallback(() => {
    try {
      localStorage.removeItem(CHAVE_STORAGE);
    } catch {
      // Nada a limpar.
    }
    setEstado(ESTADO_INICIAL);
  }, []);

  return { estado, alterarEstado: setEstado, restaurarDemonstracao };
}
