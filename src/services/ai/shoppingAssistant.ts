import { ItemCompra, ListaCompras, CategoriaCompra } from '../../types';
import { api, isAIEnabled } from '../api';

interface ShoppingInsight {
  type: 'warning' | 'suggestion' | 'saving';
  title: string;
  description: string;
  itemId?: string;
}

interface OptimizeShoppingResponse {
  success: boolean;
  insights?: ShoppingInsight[];
  optimizedItems?: ItemCompra[];
  error?: string;
}

// Gera insights mock baseados na lista atual e histórico
function generateMockInsights(
  currentList: ItemCompra[],
  history: ListaCompras[]
): ShoppingInsight[] {
  const insights: ShoppingInsight[] = [];

  // Calcular média de consumo por item
  const itemFrequency: Record<string, number[]> = {};

  history.forEach((lista) => {
    lista.itens.forEach((item) => {
      if (!itemFrequency[item.nome]) {
        itemFrequency[item.nome] = [];
      }
      itemFrequency[item.nome].push(item.quantidade);
    });
  });

  // Verificar itens com consumo acima da média
  currentList.forEach((item) => {
    const historico = itemFrequency[item.nome];
    if (historico && historico.length >= 2) {
      const media = historico.reduce((a, b) => a + b, 0) / historico.length;
      if (item.quantidade > media * 1.3) {
        insights.push({
          type: 'warning',
          title: 'Consumo acima da média',
          description: `${item.nome} está 30% acima do consumo normal.`,
          itemId: item.id,
        });
      }
    }
  });

  // Sugestões baseadas em padrões
  const categorias = currentList.map((i) => i.categoria);
  if (categorias.includes('carnes') && !categorias.includes('hortifruti')) {
    insights.push({
      type: 'suggestion',
      title: 'Adicionar vegetais?',
      description: 'Você tem carnes na lista mas poucos vegetais.',
    });
  }

  // Dica de economia
  if (currentList.some((i) => i.categoria === 'hortifruti')) {
    insights.push({
      type: 'saving',
      title: 'Dica de economia',
      description: 'Comprar hortifruti no sacolão pode economizar até 30%.',
    });
  }

  // Verificar itens frequentes que não estão na lista
  Object.entries(itemFrequency).forEach(([nome, quantidades]) => {
    if (quantidades.length >= 3) {
      const naLista = currentList.some((i) => i.nome === nome);
      if (!naLista) {
        insights.push({
          type: 'suggestion',
          title: 'Item frequente',
          description: `Você costuma comprar ${nome}. Quer adicionar?`,
        });
      }
    }
  });

  return insights.slice(0, 5);
}

export async function analyzeShoppingList(
  currentList: ItemCompra[],
  history: ListaCompras[]
): Promise<ShoppingInsight[]> {
  // Se IA está habilitada e backend disponível
  if (isAIEnabled) {
    try {
      const response = await api.post<OptimizeShoppingResponse>('/api/ai/optimize-shopping', {
        items: currentList,
        history: history.slice(-10),
      });

      if (response.success && response.insights) {
        return response.insights;
      }
    } catch (error) {
      console.warn('Backend não disponível, usando análise local:', error);
    }
  }

  // Fallback para análise local
  await new Promise((resolve) => setTimeout(resolve, 500));
  return generateMockInsights(currentList, history);
}

// Gerar lista de compras a partir do cardápio
export function generateShoppingListFromMenu(
  cardapios: Array<{ almoco?: { descricao: string }; jantar?: { descricao: string } }>,
  receitas: Array<{ nome: string; ingredientes: Array<{ nome: string; quantidade: number; unidade: string; categoria: CategoriaCompra }> }>
): ItemCompra[] {
  const items: Map<string, ItemCompra> = new Map();

  cardapios.forEach((cardapio) => {
    [cardapio.almoco?.descricao, cardapio.jantar?.descricao].forEach((descricao) => {
      if (!descricao) return;

      const receita = receitas.find((r) =>
        descricao.toLowerCase().includes(r.nome.toLowerCase())
      );

      if (receita) {
        receita.ingredientes.forEach((ing) => {
          const key = `${ing.nome}-${ing.unidade}`;
          if (items.has(key)) {
            const existing = items.get(key)!;
            existing.quantidade += ing.quantidade;
          } else {
            items.set(key, {
              id: Date.now().toString() + Math.random(),
              nome: ing.nome,
              quantidade: ing.quantidade,
              unidade: ing.unidade,
              categoria: ing.categoria,
              comprado: false,
            });
          }
        });
      }
    });
  });

  return Array.from(items.values());
}

// Hook para usar o assistente de compras
export function useShoppingAssistant() {
  const analyze = async (
    currentList: ItemCompra[],
    history: ListaCompras[]
  ): Promise<ShoppingInsight[]> => {
    return analyzeShoppingList(currentList, history);
  };

  return { analyze, generateFromMenu: generateShoppingListFromMenu };
}
