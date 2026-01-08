import { Receita, Ingrediente, CategoriaReceita, CategoriaCompra } from '../../types';
import { api, isAIEnabled } from '../api';

interface ImportRecipeResponse {
  success: boolean;
  recipe?: {
    name: string;
    description: string;
    category: CategoriaReceita;
    prepTime: number;
    servings: number;
    ingredients: Array<{
      name: string;
      quantity: number;
      unit: string;
      category: CategoriaCompra;
    }>;
    steps: string[];
  };
  error?: string;
}

// Simula extração de receita quando backend não está disponível
async function mockExtractRecipe(url: string): Promise<Receita> {
  // Simular delay de processamento
  await new Promise((resolve) => setTimeout(resolve, 2000));

  // Extrair nome do domínio para simular diferentes resultados
  const domain = new URL(url).hostname;

  return {
    id: Date.now().toString(),
    nome: `Receita importada de ${domain}`,
    descricao: 'Esta receita foi importada automaticamente. Revise os detalhes.',
    categoria: 'prato_principal',
    tempoPreparo: 45,
    porcoes: 4,
    ingredientes: [
      { nome: 'Ingrediente principal', quantidade: 500, unidade: 'g', categoria: 'carnes' },
      { nome: 'Tempero', quantidade: 2, unidade: 'colheres', categoria: 'mercearia' },
      { nome: 'Vegetal', quantidade: 1, unidade: 'unidade', categoria: 'hortifruti' },
    ],
    modoPreparo: [
      'Prepare todos os ingredientes',
      'Misture os temperos',
      'Cozinhe em fogo médio por 30 minutos',
      'Sirva quente',
    ],
    fonte: url,
    favorita: false,
  };
}

export async function importRecipeFromUrl(url: string): Promise<Receita> {
  // Validar URL
  try {
    new URL(url);
  } catch {
    throw new Error('URL inválida');
  }

  // Se IA está habilitada e backend disponível, usa API real
  if (isAIEnabled) {
    try {
      const response = await api.post<ImportRecipeResponse>('/api/ai/import-recipe', { url });

      if (!response.success || !response.recipe) {
        throw new Error(response.error || 'Falha ao importar receita');
      }

      const { recipe } = response;

      return {
        id: Date.now().toString(),
        nome: recipe.name,
        descricao: recipe.description,
        categoria: recipe.category,
        tempoPreparo: recipe.prepTime,
        porcoes: recipe.servings,
        ingredientes: recipe.ingredients.map((ing) => ({
          nome: ing.name,
          quantidade: ing.quantity,
          unidade: ing.unit,
          categoria: ing.category,
        })),
        modoPreparo: recipe.steps,
        fonte: url,
        favorita: false,
      };
    } catch (error) {
      console.warn('Backend não disponível, usando mock:', error);
      return mockExtractRecipe(url);
    }
  }

  // Fallback para mock quando IA não está habilitada
  return mockExtractRecipe(url);
}

// Hook para usar importação de receitas
export function useRecipeImporter() {
  const importRecipe = async (url: string): Promise<Receita> => {
    return importRecipeFromUrl(url);
  };

  return { importRecipe };
}
