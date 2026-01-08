import { Receita, Cardapio, Refeicao } from '../../types';
import { api, isAIEnabled } from '../api';

interface MenuSuggestion {
  cafeDaManha: string[];
  almoco: string[];
  jantar: string[];
}

interface SuggestMenuResponse {
  success: boolean;
  suggestions?: MenuSuggestion;
  error?: string;
}

// Sugestões mock baseadas em receitas existentes
function generateMockSuggestions(
  receitas: Receita[],
  historico: Cardapio[]
): MenuSuggestion {
  const cafeDaManha = [
    'Pão com manteiga e café',
    'Tapioca com queijo e presunto',
    'Ovos mexidos com torrada',
    'Frutas com granola e iogurte',
    'Panquecas com mel',
  ];

  const almoco = receitas
    .filter((r) => r.categoria === 'prato_principal' || r.categoria === 'salada')
    .slice(0, 3)
    .map((r) => r.nome);

  if (almoco.length < 3) {
    almoco.push(
      'Frango grelhado com legumes',
      'Arroz com feijão e bife',
      'Peixe assado com salada'
    );
  }

  const jantar = [
    'Sopa de legumes',
    'Salada completa',
    'Omelete com salada',
    'Sanduíche natural',
    'Crepe de frango',
  ];

  // Evitar repetições recentes
  const recentMeals = historico.slice(-3).flatMap((c) => [
    c.almoco?.descricao,
    c.jantar?.descricao,
  ]).filter(Boolean);

  return {
    cafeDaManha: cafeDaManha.slice(0, 3),
    almoco: almoco.filter((m) => !recentMeals.includes(m)).slice(0, 3),
    jantar: jantar.filter((m) => !recentMeals.includes(m)).slice(0, 3),
  };
}

export async function suggestMenu(
  date: string,
  receitas: Receita[],
  historico: Cardapio[],
  preferences?: { avoidRepetition?: boolean; favorRecipes?: boolean }
): Promise<MenuSuggestion> {
  // Se IA está habilitada e backend disponível
  if (isAIEnabled) {
    try {
      const response = await api.post<SuggestMenuResponse>('/api/ai/suggest-menu', {
        date,
        receitas: receitas.map((r) => ({ id: r.id, nome: r.nome, categoria: r.categoria })),
        historico: historico.slice(-7),
        preferences,
      });

      if (response.success && response.suggestions) {
        return response.suggestions;
      }
    } catch (error) {
      console.warn('Backend não disponível, usando sugestões locais:', error);
    }
  }

  // Fallback para sugestões locais
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return generateMockSuggestions(receitas, historico);
}

// Hook para usar sugestões de cardápio
export function useMenuSuggester() {
  const getSuggestions = async (
    date: string,
    receitas: Receita[],
    historico: Cardapio[]
  ): Promise<MenuSuggestion> => {
    return suggestMenu(date, receitas, historico);
  };

  return { getSuggestions };
}
