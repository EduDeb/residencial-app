import { create } from 'zustand';
import {
  Funcionario,
  Tarefa,
  Cardapio,
  Receita,
  ListaCompras,
  Insight,
  ItemCompra
} from '../types';
import { api } from '../services/api';

// Import mock data as fallback
import {
  funcionariosMock,
  tarefasMock,
  cardapioMock,
  receitasMock,
  listasComprasMock,
  insightsMock
} from '../data/mockData';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

interface AppState {
  // Loading states
  isLoading: boolean;
  error: string | null;

  // Funcionários
  funcionarios: Funcionario[];
  fetchFuncionarios: () => Promise<void>;
  addFuncionario: (funcionario: Omit<Funcionario, 'id'>) => Promise<void>;
  updateFuncionario: (id: string, funcionario: Partial<Funcionario>) => Promise<void>;
  deleteFuncionario: (id: string) => Promise<void>;

  // Tarefas
  tarefas: Tarefa[];
  fetchTarefas: () => Promise<void>;
  addTarefa: (tarefa: Omit<Tarefa, 'id'>) => Promise<void>;
  updateTarefa: (id: string, tarefa: Partial<Tarefa>) => Promise<void>;
  deleteTarefa: (id: string) => Promise<void>;
  reorderTarefas: (activeId: string, overId: string) => void;

  // Cardápio
  cardapios: Cardapio[];
  fetchCardapios: () => Promise<void>;
  updateCardapio: (id: string, cardapio: Partial<Cardapio>) => Promise<void>;

  // Receitas
  receitas: Receita[];
  fetchReceitas: () => Promise<void>;
  addReceita: (receita: Omit<Receita, 'id'>) => Promise<void>;
  updateReceita: (id: string, receita: Partial<Receita>) => Promise<void>;
  deleteReceita: (id: string) => Promise<void>;
  toggleFavorita: (id: string) => Promise<void>;

  // Lista de Compras
  listasCompras: ListaCompras[];
  fetchListasCompras: () => Promise<void>;
  addListaCompras: (lista: Omit<ListaCompras, 'id' | 'dataCriacao'>) => Promise<void>;
  updateListaCompras: (id: string, lista: Partial<ListaCompras>) => Promise<void>;
  deleteListaCompras: (id: string) => Promise<void>;
  toggleItemComprado: (listaId: string, itemId: string) => Promise<void>;
  addItemToLista: (listaId: string, item: Omit<ItemCompra, 'id'>) => Promise<void>;
  removeItemFromLista: (listaId: string, itemId: string) => Promise<void>;

  // Insights
  insights: Insight[];
  markInsightAsRead: (id: string) => void;

  // UI State
  sidebarOpen: boolean;
  toggleSidebar: () => void;

  // Initialize all data
  initializeData: () => Promise<void>;
}

// Helper to check if backend is available
let backendAvailable = true;

async function tryApi<T>(apiCall: () => Promise<T>, fallback: T): Promise<T> {
  if (!backendAvailable) return fallback;

  try {
    return await apiCall();
  } catch (error) {
    console.warn('Backend não disponível, usando dados locais:', error);
    backendAvailable = false;
    return fallback;
  }
}

// Helper to parse JSON fields from SQLite (arrays stored as JSON strings)
function parseFuncionario(f: Funcionario): Funcionario {
  return {
    ...f,
    diasTrabalho: typeof f.diasTrabalho === 'string'
      ? JSON.parse(f.diasTrabalho)
      : f.diasTrabalho || [],
  };
}

function parseReceita(r: Receita): Receita {
  return {
    ...r,
    ingredientes: typeof r.ingredientes === 'string'
      ? JSON.parse(r.ingredientes)
      : r.ingredientes || [],
    modoPreparo: typeof r.modoPreparo === 'string'
      ? JSON.parse(r.modoPreparo)
      : r.modoPreparo || [],
  };
}

export const useStore = create<AppState>((set, get) => ({
  // Loading states
  isLoading: false,
  error: null,

  // Funcionários
  funcionarios: [],
  fetchFuncionarios: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await tryApi(
        () => api.get<ApiResponse<Funcionario[]>>('/api/funcionarios'),
        { success: true, data: funcionariosMock }
      );
      // Parse JSON fields from SQLite
      const funcionarios = response.data.map(parseFuncionario);
      set({ funcionarios, isLoading: false });
    } catch (error) {
      set({ funcionarios: funcionariosMock, isLoading: false });
    }
  },
  addFuncionario: async (funcionario) => {
    try {
      const response = await tryApi(
        () => api.post<ApiResponse<Funcionario>>('/api/funcionarios', funcionario),
        { success: true, data: { ...funcionario, id: Date.now().toString() } as Funcionario }
      );
      set((state) => ({
        funcionarios: [...state.funcionarios, response.data],
      }));
    } catch (error) {
      // Optimistic update fallback
      set((state) => ({
        funcionarios: [...state.funcionarios, { ...funcionario, id: Date.now().toString() } as Funcionario],
      }));
    }
  },
  updateFuncionario: async (id, funcionario) => {
    try {
      await tryApi(
        () => api.put<ApiResponse<Funcionario>>(`/api/funcionarios/${id}`, funcionario),
        { success: true, data: funcionario as Funcionario }
      );
    } catch {
      // Continue with optimistic update
    }
    set((state) => ({
      funcionarios: state.funcionarios.map((f) =>
        f.id === id ? { ...f, ...funcionario } : f
      ),
    }));
  },
  deleteFuncionario: async (id) => {
    try {
      await tryApi(
        () => api.delete<ApiResponse<void>>(`/api/funcionarios/${id}`),
        { success: true, data: undefined }
      );
    } catch {
      // Continue with optimistic update
    }
    set((state) => ({
      funcionarios: state.funcionarios.filter((f) => f.id !== id),
    }));
  },

  // Tarefas
  tarefas: [],
  fetchTarefas: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await tryApi(
        () => api.get<ApiResponse<Tarefa[]>>('/api/tarefas'),
        { success: true, data: tarefasMock }
      );
      set({ tarefas: response.data, isLoading: false });
    } catch {
      set({ tarefas: tarefasMock, isLoading: false });
    }
  },
  addTarefa: async (tarefa) => {
    try {
      const response = await tryApi(
        () => api.post<ApiResponse<Tarefa>>('/api/tarefas', tarefa),
        { success: true, data: { ...tarefa, id: Date.now().toString() } as Tarefa }
      );
      set((state) => ({
        tarefas: [...state.tarefas, response.data],
      }));
    } catch {
      set((state) => ({
        tarefas: [...state.tarefas, { ...tarefa, id: Date.now().toString() } as Tarefa],
      }));
    }
  },
  updateTarefa: async (id, tarefa) => {
    try {
      await tryApi(
        () => api.put<ApiResponse<Tarefa>>(`/api/tarefas/${id}`, tarefa),
        { success: true, data: tarefa as Tarefa }
      );
    } catch {
      // Continue
    }
    set((state) => ({
      tarefas: state.tarefas.map((t) =>
        t.id === id ? { ...t, ...tarefa } : t
      ),
    }));
  },
  deleteTarefa: async (id) => {
    try {
      await tryApi(
        () => api.delete<ApiResponse<void>>(`/api/tarefas/${id}`),
        { success: true, data: undefined }
      );
    } catch {
      // Continue
    }
    set((state) => ({
      tarefas: state.tarefas.filter((t) => t.id !== id),
    }));
  },
  reorderTarefas: (activeId, overId) => {
    set((state) => {
      const oldIndex = state.tarefas.findIndex((t) => t.id === activeId);
      const newIndex = state.tarefas.findIndex((t) => t.id === overId);

      if (oldIndex === -1 || newIndex === -1) return state;

      const newTarefas = [...state.tarefas];
      const [removed] = newTarefas.splice(oldIndex, 1);
      newTarefas.splice(newIndex, 0, removed);

      return { tarefas: newTarefas };
    });
  },

  // Cardápio
  cardapios: [],
  fetchCardapios: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await tryApi(
        () => api.get<ApiResponse<Cardapio[]>>('/api/cardapios'),
        { success: true, data: cardapioMock }
      );
      set({ cardapios: response.data, isLoading: false });
    } catch {
      set({ cardapios: cardapioMock, isLoading: false });
    }
  },
  updateCardapio: async (id, cardapio) => {
    try {
      await tryApi(
        () => api.put<ApiResponse<Cardapio>>(`/api/cardapios/${id}`, cardapio),
        { success: true, data: cardapio as Cardapio }
      );
    } catch {
      // Continue
    }
    set((state) => ({
      cardapios: state.cardapios.map((c) =>
        c.id === id ? { ...c, ...cardapio } : c
      ),
    }));
  },

  // Receitas
  receitas: [],
  fetchReceitas: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await tryApi(
        () => api.get<ApiResponse<Receita[]>>('/api/receitas'),
        { success: true, data: receitasMock }
      );
      // Parse JSON fields from SQLite
      const receitas = response.data.map(parseReceita);
      set({ receitas, isLoading: false });
    } catch {
      set({ receitas: receitasMock, isLoading: false });
    }
  },
  addReceita: async (receita) => {
    try {
      const response = await tryApi(
        () => api.post<ApiResponse<Receita>>('/api/receitas', receita),
        { success: true, data: { ...receita, id: Date.now().toString() } as Receita }
      );
      set((state) => ({
        receitas: [...state.receitas, response.data],
      }));
    } catch {
      set((state) => ({
        receitas: [...state.receitas, { ...receita, id: Date.now().toString() } as Receita],
      }));
    }
  },
  updateReceita: async (id, receita) => {
    try {
      await tryApi(
        () => api.put<ApiResponse<Receita>>(`/api/receitas/${id}`, receita),
        { success: true, data: receita as Receita }
      );
    } catch {
      // Continue
    }
    set((state) => ({
      receitas: state.receitas.map((r) =>
        r.id === id ? { ...r, ...receita } : r
      ),
    }));
  },
  deleteReceita: async (id) => {
    try {
      await tryApi(
        () => api.delete<ApiResponse<void>>(`/api/receitas/${id}`),
        { success: true, data: undefined }
      );
    } catch {
      // Continue
    }
    set((state) => ({
      receitas: state.receitas.filter((r) => r.id !== id),
    }));
  },
  toggleFavorita: async (id) => {
    try {
      await tryApi(
        () => api.patch<ApiResponse<Receita>>(`/api/receitas/${id}/favorita`),
        { success: true, data: {} as Receita }
      );
    } catch {
      // Continue
    }
    set((state) => ({
      receitas: state.receitas.map((r) =>
        r.id === id ? { ...r, favorita: !r.favorita } : r
      ),
    }));
  },

  // Lista de Compras
  listasCompras: [],
  fetchListasCompras: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await tryApi(
        () => api.get<ApiResponse<ListaCompras[]>>('/api/listas-compras'),
        { success: true, data: listasComprasMock }
      );
      set({ listasCompras: response.data, isLoading: false });
    } catch {
      set({ listasCompras: listasComprasMock, isLoading: false });
    }
  },
  addListaCompras: async (lista) => {
    try {
      const response = await tryApi(
        () => api.post<ApiResponse<ListaCompras>>('/api/listas-compras', lista),
        { success: true, data: { ...lista, id: Date.now().toString(), dataCriacao: new Date().toISOString(), itens: [] } as ListaCompras }
      );
      set((state) => ({
        listasCompras: [...state.listasCompras, response.data],
      }));
    } catch {
      set((state) => ({
        listasCompras: [...state.listasCompras, { ...lista, id: Date.now().toString(), dataCriacao: new Date().toISOString(), itens: [] } as ListaCompras],
      }));
    }
  },
  updateListaCompras: async (id, lista) => {
    try {
      await tryApi(
        () => api.put<ApiResponse<ListaCompras>>(`/api/listas-compras/${id}`, lista),
        { success: true, data: lista as ListaCompras }
      );
    } catch {
      // Continue
    }
    set((state) => ({
      listasCompras: state.listasCompras.map((l) =>
        l.id === id ? { ...l, ...lista } : l
      ),
    }));
  },
  deleteListaCompras: async (id) => {
    try {
      await tryApi(
        () => api.delete<ApiResponse<void>>(`/api/listas-compras/${id}`),
        { success: true, data: undefined }
      );
    } catch {
      // Continue
    }
    set((state) => ({
      listasCompras: state.listasCompras.filter((l) => l.id !== id),
    }));
  },
  toggleItemComprado: async (listaId, itemId) => {
    try {
      await tryApi(
        () => api.patch<ApiResponse<ItemCompra>>(`/api/listas-compras/${listaId}/itens/${itemId}/toggle`),
        { success: true, data: {} as ItemCompra }
      );
    } catch {
      // Continue
    }
    set((state) => ({
      listasCompras: state.listasCompras.map((l) =>
        l.id === listaId
          ? {
              ...l,
              itens: l.itens.map((i) =>
                i.id === itemId ? { ...i, comprado: !i.comprado } : i
              ),
            }
          : l
      ),
    }));
  },
  addItemToLista: async (listaId, item) => {
    try {
      const response = await tryApi(
        () => api.post<ApiResponse<ItemCompra>>(`/api/listas-compras/${listaId}/itens`, item),
        { success: true, data: { ...item, id: Date.now().toString() } as ItemCompra }
      );
      set((state) => ({
        listasCompras: state.listasCompras.map((l) =>
          l.id === listaId ? { ...l, itens: [...l.itens, response.data] } : l
        ),
      }));
    } catch {
      set((state) => ({
        listasCompras: state.listasCompras.map((l) =>
          l.id === listaId ? { ...l, itens: [...l.itens, { ...item, id: Date.now().toString() } as ItemCompra] } : l
        ),
      }));
    }
  },
  removeItemFromLista: async (listaId, itemId) => {
    try {
      await tryApi(
        () => api.delete<ApiResponse<void>>(`/api/listas-compras/${listaId}/itens/${itemId}`),
        { success: true, data: undefined }
      );
    } catch {
      // Continue
    }
    set((state) => ({
      listasCompras: state.listasCompras.map((l) =>
        l.id === listaId
          ? { ...l, itens: l.itens.filter((i) => i.id !== itemId) }
          : l
      ),
    }));
  },

  // Insights (local only for now)
  insights: insightsMock,
  markInsightAsRead: (id) =>
    set((state) => ({
      insights: state.insights.map((i) =>
        i.id === id ? { ...i, lido: true } : i
      ),
    })),

  // UI State
  sidebarOpen: false,
  toggleSidebar: () =>
    set((state) => ({
      sidebarOpen: !state.sidebarOpen,
    })),

  // Initialize all data
  initializeData: async () => {
    const { fetchFuncionarios, fetchTarefas, fetchCardapios, fetchReceitas, fetchListasCompras } = get();
    await Promise.all([
      fetchFuncionarios(),
      fetchTarefas(),
      fetchCardapios(),
      fetchReceitas(),
      fetchListasCompras(),
    ]);
  },
}));
