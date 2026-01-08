// Tipos para Funcionários
export interface Funcionario {
  id: string;
  nome: string;
  funcao: string;
  telefone: string;
  email?: string;
  foto?: string;
  diasTrabalho: DiaSemana[];
  horarioInicio: string;
  horarioFim: string;
  ativo: boolean;
  dataAdmissao: string;
}

export type DiaSemana = 'segunda' | 'terca' | 'quarta' | 'quinta' | 'sexta' | 'sabado' | 'domingo';

// Tipos para Tarefas
export interface Tarefa {
  id: string;
  titulo: string;
  descricao?: string;
  funcionarioId?: string;
  status: StatusTarefa;
  prioridade: Prioridade;
  frequencia: Frequencia;
  dataVencimento?: string;
  dataConclusao?: string;
  observacoes?: string;
  categoria: CategoriaTarefa;
}

export type StatusTarefa = 'pendente' | 'em_andamento' | 'concluida';
export type Prioridade = 'baixa' | 'media' | 'alta';
export type Frequencia = 'diaria' | 'semanal' | 'mensal' | 'unica';
export type CategoriaTarefa = 'limpeza' | 'manutencao' | 'jardim' | 'cozinha' | 'outros';

// Tipos para Cardápio
export interface Cardapio {
  id: string;
  data: string;
  cafeDaManha?: Refeicao;
  lancheManha?: Refeicao;
  almoco?: Refeicao;
  lancheTarde?: Refeicao;
  jantar?: Refeicao;
  temConvidados: boolean;
  numeroConvidados?: number;
  observacoes?: string;
}

export interface Refeicao {
  receitaId?: string;
  descricao: string;
  preparadoPor?: string;
}

// Tipos para Receitas
export interface Receita {
  id: string;
  nome: string;
  descricao?: string;
  categoria: CategoriaReceita;
  tempoPreparo: number; // em minutos
  porcoes: number;
  ingredientes: Ingrediente[];
  modoPreparo: string[];
  imagem?: string;
  fonte?: string; // URL de onde foi importada
  observacoes?: string;
  favorita: boolean;
}

export interface Ingrediente {
  nome: string;
  quantidade: number;
  unidade: string;
  categoria: CategoriaCompra;
}

export type CategoriaReceita = 'entrada' | 'prato_principal' | 'sobremesa' | 'lanche' | 'bebida' | 'salada' | 'sopa';

// Tipos para Lista de Compras
export interface ListaCompras {
  id: string;
  nome: string;
  dataCriacao: string;
  dataCompra?: string;
  itens: ItemCompra[];
  status: StatusLista;
  valorTotal?: number;
}

export interface ItemCompra {
  id: string;
  nome: string;
  quantidade: number;
  unidade: string;
  categoria: CategoriaCompra;
  comprado: boolean;
  preco?: number;
  observacao?: string;
}

export type CategoriaCompra = 'hortifruti' | 'carnes' | 'laticinios' | 'mercearia' | 'limpeza' | 'bebidas' | 'padaria' | 'outros';
export type StatusLista = 'ativa' | 'concluida' | 'arquivada';

// Tipos para Insights
export interface Insight {
  id: string;
  tipo: TipoInsight;
  titulo: string;
  descricao: string;
  icone: string;
  cor: 'blue' | 'green' | 'yellow' | 'red';
  dataCriacao: string;
  lido: boolean;
  acao?: {
    texto: string;
    link: string;
  };
}

export type TipoInsight = 'sugestao' | 'alerta' | 'economia' | 'reaproveitamento';

// Tipos para Eventos do Calendário
export interface EventoCalendario {
  id: string;
  titulo: string;
  data: string;
  tipo: TipoEvento;
  cor: string;
  descricao?: string;
}

export type TipoEvento = 'tarefa' | 'cardapio' | 'convidados' | 'compras' | 'outro';
