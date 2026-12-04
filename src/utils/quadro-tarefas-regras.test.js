import {
  SEM_ETIQUETAS,
  colunasDoQuadro,
  definirEtiquetas,
  etiquetaVisivel,
  moverEntreColunas,
  tarefaEhDoSetor,
  tarefaEstaNaColuna,
} from './quadro-tarefas-regras';

const triagem = { id: 'q1', etiquetaId: null, colunas: [SEM_ETIQUETAS, 'A::x', 'A::y'] };
const deX = { id: 'q2', etiquetaId: 'A::x', colunas: [SEM_ETIQUETAS, 'A::1', 'A::2'] };
const com = (...etiquetas) => ({ etiquetas, responsavelSetor: 'A' });

describe('regras dos quadros de tarefas', () => {
  it('"Sem etiquetas" mostra o que não tem etiqueta das colunas do quadro', () => {
    expect(tarefaEstaNaColuna(com('geral', 'A::urgente'), triagem, SEM_ETIQUETAS)).toBe(true);
    expect(tarefaEstaNaColuna(com('A::x'), triagem, SEM_ETIQUETAS)).toBe(false);
  });

  it('triada em um quadro, entra no outro e anda sem perder a etiqueta dele', () => {
    const triada = com(...moverEntreColunas(com(), triagem, SEM_ETIQUETAS, 'A::x'));
    expect(tarefaEstaNaColuna(com(), deX, SEM_ETIQUETAS)).toBe(false);
    expect(tarefaEstaNaColuna(triada, deX, SEM_ETIQUETAS)).toBe(true);
    const andou = com(...moverEntreColunas(triada, deX, SEM_ETIQUETAS, 'A::1'));
    expect(andou.etiquetas).toEqual(['A::x', 'A::1']);
    expect(tarefaEstaNaColuna(andou, triagem, 'A::x')).toBe(true);
    expect(moverEntreColunas(andou, deX, 'A::1', SEM_ETIQUETAS)).toEqual(['A::x']);
  });

  it('a mesma coluna em dois quadros com etiqueta não mistura os cartões', () => {
    const deY = { ...deX, etiquetaId: 'A::y' };
    expect(tarefaEstaNaColuna(com('A::x', 'A::1'), deY, 'A::1')).toBe(false);
  });

  it('mover troca a etiqueta de origem pela de destino', () => {
    expect(moverEntreColunas(com('geral', 'A::x', 'A::u'), triagem, 'A::x', 'A::y')).toEqual(['geral', 'A::u', 'A::y']);
    expect(moverEntreColunas(com('geral'), triagem, SEM_ETIQUETAS, 'A::x')).toEqual(['geral', 'A::x']);
  });

  it('mover para "Sem etiquetas" retira só as das colunas', () => {
    expect(moverEntreColunas(com('geral', 'A::x', 'A::u', 'B::k'), triagem, 'A::x', SEM_ETIQUETAS)).toEqual(['geral', 'A::u', 'B::k']);
  });

  it('a etiqueta mantém a tarefa no setor quando o responsável muda', () => {
    expect(tarefaEhDoSetor({ ...com('A::x'), responsavelSetor: 'B' }, 'A')).toBe(true);
    expect(tarefaEhDoSetor({ ...com(), responsavelSetor: 'B' }, 'A')).toBe(false);
  });

  it('o campo de etiquetas preserva as de outros setores', () => {
    expect(definirEtiquetas(com('A::x', 'B::k'), 'A', ['geral'])).toEqual(['B::k', 'geral']);
    expect(['geral', 'A::x'].filter((id) => etiquetaVisivel(id, null))).toEqual(['geral']);
  });

  it('as colunas são só as escolhidas, na ordem escolhida', () => {
    const etiquetas = [{ id: 'A::x' }, { id: 'A::y' }];
    expect(colunasDoQuadro({ colunas: ['A::y', SEM_ETIQUETAS] }, etiquetas).map((c) => c.id)).toEqual(['A::y', SEM_ETIQUETAS]);
  });
});
