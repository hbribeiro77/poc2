/**
 * Somente dados de demonstração. Nenhuma regra depende destes nomes: setores, quadros e etiquetas abaixo são do mesmo
 * tipo dos que a equipe cria pela tela.
 */
import { SEM_ETIQUETAS, idEtiqueta } from '../utils/quadro-tarefas-regras';

/** Função que delega a configuração dos quadros sem dar gestão da equipe. */
export const FUNCAO_ORGANIZADOR_QUADRO = 'Organizador de quadro';

export const CORES_ETIQUETAS = ['#1971c2', '#e8590c', '#845ef7', '#1098ad', '#c2255c', '#f08c00', '#2f9e44', '#e03131'];

export const ETIQUETAS_USO_GERAL = [
  { id: 'est-peca', nome: 'Peça', cor: '#f0ad4e' },
  { id: 'est-honorarios', nome: 'Honorários', cor: '#32cd32' },
  { id: 'est-documentacao', nome: 'Documentação', cor: '#003366' },
  { id: 'est-audiencia', nome: 'Audiência', cor: '#9c36b5' },
];

const AUTOR = 'Teste Defensor - Portal Defensor';
const CAMARA = 'Câmara de Autocomposição de Conflitos Cível';
const PRIMEIRA = '1ª DEFENSORIA PÚBLICA ESPECIALIZADA DO JÚRI DO FORO CENTRAL';
const TERCEIRA = '3ª DEFENSORIA PÚBLICA ESPECIALIZADA DO JÚRI DO FORO CENTRAL';

const etiquetas = (setor, lista) => lista.map(([slug, nome, cor]) => ({ id: idEtiqueta(setor, slug), nome, cor }));
const quadro = (setor, id, nome, etiqueta, colunas) => ({
  id,
  nome,
  etiquetaId: etiqueta && idEtiqueta(setor, etiqueta),
  colunas: [SEM_ETIQUETAS, ...colunas.map((slug) => idEtiqueta(setor, slug))],
});

/**
 * Prazo e datas são relativos a hoje (prazo negativo = vencida), para a demonstração não envelhecer.
 * `responsavelId` nulo = tarefa com o setor, ainda sem pessoa.
 */
function tarefa(setor, numero, titulo, { dias = 0, equipe = [], gerais = [], eventos = [], criadaEm, autor = AUTOR, ...campos }) {
  const criacao = { id: `ev-${numero}`, tipo: 'envio', autor, texto: 'criou a tarefa para', destaque: setor };
  return {
    id: `t${numero}`,
    numero,
    titulo,
    descricao: 'Verificar os documentos da tarefa e seguir o modelo já disponibilizado.',
    autor,
    criadaEm,
    criadaHaDias: dias + 2,
    assistido: null,
    pasta: null,
    responsavelSetor: setor,
    responsavelId: null,
    prazoDias: null,
    situacao: 'andamento',
    etiquetas: [...gerais, ...equipe.map((slug) => idEtiqueta(setor, slug))],
    inscritos: [],
    // Por quadro; `padrao` vale enquanto a tarefa não for movida nele.
    diasNaEtapa: { padrao: dias },
    historico: [criadaEm ? { ...criacao, ts: Date.parse(criadaEm) } : { ...criacao, haDias: dias + 2 }, ...eventos],
    ...campos,
  };
}

const eventoGeral = (id, nome, cor) => ({ id, tipo: 'etiqueta', autor: AUTOR, texto: 'adicionou a etiqueta', rotulos: [{ nome, cor }], haDias: 1 });

export const ESTADO_INICIAL = {
  setores: {
    [CAMARA]: {
      etiquetas: etiquetas(CAMARA, [
        ['superendividamento', 'Superendividamento', '#1971c2'],
        ['saude', 'Saúde', '#2f9e44'],
        ['moradia', 'Moradia', '#e8590c'],
        ['educacao', 'Educação', '#845ef7'],
        ['negociacao', 'Em negociação', '#1098ad'],
        ['acordo', 'Minutando acordo', '#f08c00'],
        ['laudo', 'Aguardando laudo', '#c2255c'],
        ['urgente', 'Urgente', '#e03131'],
      ]),
      quadros: [
        quadro(CAMARA, 'cam-1', 'Triagem', null, ['superendividamento', 'saude', 'moradia', 'educacao']),
        quadro(CAMARA, 'cam-2', 'Superendividamento', 'superendividamento', ['negociacao', 'acordo']),
        quadro(CAMARA, 'cam-3', 'Saúde', 'saude', ['laudo', 'negociacao']),
      ],
    },
    [PRIMEIRA]: {
      etiquetas: etiquetas(PRIMEIRA, [['urgente', 'Urgente', '#e03131'], ['reu-preso', 'Réu preso', '#5f3dc4']]),
      quadros: [],
    },
    [TERCEIRA]: {
      etiquetas: etiquetas(TERCEIRA, [
        ['elaboracao', 'Em elaboração', '#1971c2'],
        ['revisao', 'Em revisão', '#e8590c'],
        ['protocolo', 'Protocolo', '#845ef7'],
        ['urgente', 'Urgente', '#e03131'],
      ]),
      quadros: [quadro(TERCEIRA, 'ter-1', 'Peças', null, ['elaboracao', 'revisao', 'protocolo'])],
    },
  },
  tarefas: [
    tarefa(CAMARA, 28409, 'Fazer cálculo de honorários', {
      descricao: 'Precisa fazer o cálculo de honorários, faça conforme o modelo já disponibilizado',
      criadaEm: '2024-10-03T18:40:29', gerais: ['est-peca', 'est-honorarios'], dias: 1,
      eventos: [eventoGeral('ev-28409-b', 'Honorários', '#32cd32'), eventoGeral('ev-28409-c', 'Peça', '#f0ad4e')],
    }),
    tarefa(CAMARA, 28604, 'Avaliar acordo de dívida bancária', {
      autor: 'Paula Menezes - Defensoria de Pelotas', assistido: 'Ivone Machado', pasta: '58180412', prazoDias: 5, dias: 1, gerais: ['est-documentacao'],
    }),
    tarefa(CAMARA, 28611, 'Designar sessão de conciliação', {
      autor: 'Rafael Antunes - Defensoria de Caxias do Sul', assistido: 'Nilton Borba', pasta: '58180977', prazoDias: 12, gerais: ['est-audiencia'],
    }),
    tarefa(CAMARA, 28588, 'Contatar credor para proposta', {
      autor: 'Cíntia Rosa - Defensoria de Santa Maria', assistido: 'Lúcia Ferraz', pasta: '58176530', responsavelId: 'anaRenata_cam',
      prazoDias: 2, dias: 3, equipe: ['negociacao', 'superendividamento', 'urgente'],
    }),
    tarefa(CAMARA, 28573, 'Minutar termo de acordo', {
      autor: 'Otávio Reis - Defensoria de Uruguaiana', assistido: 'Cleber Nunes', pasta: '58171108', responsavelId: 'tecHumberto',
      prazoDias: -1, dias: 6, gerais: ['est-peca'], equipe: ['superendividamento', 'acordo'],
    }),
    tarefa(CAMARA, 28592, 'Solicitar fornecimento de medicamento', {
      autor: 'Joana Prates - Defensoria de Bagé', assistido: 'Arlete Simões', pasta: '58177201', responsavelId: 'tecDaniel_cam',
      prazoDias: 1, dias: 2, equipe: ['saude', 'laudo'],
    }),
    tarefa(CAMARA, 28597, 'Propor acordo de reassentamento', {
      autor: 'Marcelo Viana - Defensoria de Canoas', assistido: 'Dirceu Paz', pasta: '58178844', prazoDias: 9, dias: 2, equipe: ['moradia'],
    }),
    tarefa(PRIMEIRA, 28412, 'Elaborar resposta à acusação', {
      assistido: 'Marcos Vieira', pasta: '58148128', responsavelId: 'anaCarlos', prazoDias: 2, dias: 1, gerais: ['est-peca'], equipe: ['reu-preso'],
    }),
    tarefa(PRIMEIRA, 28415, 'Solicitar certidão de antecedentes', {
      assistido: 'Rosana Teixeira', pasta: '58120344', responsavelId: 'tecHumberto', prazoDias: -2, dias: 5, gerais: ['est-documentacao'], equipe: ['urgente'],
    }),
    tarefa(PRIMEIRA, 28420, 'Contatar testemunhas para o plenário', {
      assistido: 'Edson Moraes', pasta: '57990217', responsavelId: 'estJoao', prazoDias: 6, dias: 3, gerais: ['est-audiencia'],
    }),
    tarefa(PRIMEIRA, 28431, 'Conferir laudo pericial', {
      assistido: 'Assistido sob sigilo', pasta: '58077410', responsavelId: 'anaCarlos', prazoDias: 1, dias: 1, sigilosa: true,
    }),
    tarefa(PRIMEIRA, 28433, 'Atualizar escala de plantão', { responsavelId: 'tecAna', prazoDias: 9 }),
    tarefa(TERCEIRA, 28502, 'Elaborar recurso em sentido estrito', {
      assistido: 'Vanessa Rocha', pasta: '58160218', responsavelId: 'tecHumberto', prazoDias: 3, dias: 2, gerais: ['est-peca'], equipe: ['elaboracao', 'urgente'],
    }),
    tarefa(TERCEIRA, 28506, 'Redigir pedido de liberdade provisória', {
      assistido: 'Diego Amaral', pasta: '58161177', responsavelId: 'anaLucas_3', prazoDias: -1, dias: 6, gerais: ['est-peca'], equipe: ['revisao'],
    }),
    tarefa(TERCEIRA, 28511, 'Solicitar cópia do inquérito', { assistido: 'Helena Prado', pasta: '58149950', prazoDias: 8, dias: 1 }),
    tarefa(TERCEIRA, 28514, 'Analisar laudo de necropsia', {
      assistido: 'Assistido sob sigilo', pasta: '58130021', responsavelId: 'defMarcia_3', prazoDias: 5, dias: 3, equipe: ['elaboracao'], sigilosa: true,
    }),
    tarefa(TERCEIRA, 28390, 'Juntar procuração atualizada', {
      assistido: 'Simone Alves', pasta: '58011874', responsavelId: 'estFernanda_3', situacao: 'concluida', dias: 2,
    }),
  ],
};

const SIMULADAS = [
  ['Analisar pedido do assistido', { autor: 'Marta Oliveira - Defensoria de Passo Fundo', assistido: 'Alan Siqueira', pasta: '58170031', prazoDias: 3 }],
  ['Organizar mutirão de atendimento', { autor: 'Igor Bastos - Defensoria de Rio Grande' }],
  ['Solicitar documentos complementares', { autor: 'Tânia Lemos - Defensoria de Bagé', assistido: 'Leandro Maia', pasta: '58170242', prazoDias: 10, gerais: ['est-documentacao'] }],
];

export function criaTarefaSimulada(setor, indice, numero) {
  const [titulo, campos] = SIMULADAS[indice % SIMULADAS.length];
  const nova = tarefa(setor, numero, titulo, campos);
  return { ...nova, criadaHaDias: 0, historico: nova.historico.map((ev) => ({ ...ev, ts: Date.now() })) };
}
