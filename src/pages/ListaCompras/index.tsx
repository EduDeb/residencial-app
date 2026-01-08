import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  Plus,
  ShoppingCart,
  Check,
  Trash2,
  Archive,
  Clock,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Lightbulb,
  PiggyBank,
  X,
  Loader2,
  Share2,
  Copy,
  TrendingUp,
  TrendingDown,
  Minus,
  DollarSign,
} from 'lucide-react';
import { Header } from '../../components/layout';
import {
  Card,
  Button,
  Badge,
  Modal,
  Input,
  Select,
  Checkbox,
  Tabs,
  EmptyState,
} from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import { useStore } from '../../stores/useStore';
import { ListaCompras as ListaComprasType, ItemCompra, CategoriaCompra, StatusLista } from '../../types';
import { analyzeShoppingList } from '../../services/ai/shoppingAssistant';

interface ShoppingInsight {
  type: 'warning' | 'suggestion' | 'saving';
  title: string;
  description: string;
  itemId?: string;
}

interface PriceHistory {
  avgPrice: number;
  minPrice: number;
  maxPrice: number;
  lastPrice?: number;
  trend: 'up' | 'down' | 'stable';
  count: number;
}

// Helper function to normalize item names for comparison
function normalizeItemName(name: string): string {
  return name.toLowerCase().trim().replace(/\s+/g, ' ');
}

// Get price history for an item from completed lists
function getPriceHistory(
  itemName: string,
  completedLists: ListaComprasType[],
  currentPrice?: number
): PriceHistory | null {
  const normalizedName = normalizeItemName(itemName);
  const prices: { price: number; date: string }[] = [];

  completedLists.forEach((lista) => {
    lista.itens.forEach((item) => {
      if (normalizeItemName(item.nome) === normalizedName && item.preco) {
        prices.push({
          price: item.preco,
          date: lista.dataCompra || lista.dataCriacao,
        });
      }
    });
  });

  if (prices.length === 0) return null;

  // Sort by date (most recent first)
  prices.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const allPrices = prices.map((p) => p.price);
  const avgPrice = allPrices.reduce((a, b) => a + b, 0) / allPrices.length;
  const minPrice = Math.min(...allPrices);
  const maxPrice = Math.max(...allPrices);
  const lastPrice = prices[0]?.price;

  // Calculate trend based on current price vs average
  let trend: 'up' | 'down' | 'stable' = 'stable';
  if (currentPrice) {
    const diff = (currentPrice - avgPrice) / avgPrice;
    if (diff > 0.1) trend = 'up';
    else if (diff < -0.1) trend = 'down';
  }

  return {
    avgPrice,
    minPrice,
    maxPrice,
    lastPrice,
    trend,
    count: prices.length,
  };
}

const categoriasCompra: { value: CategoriaCompra; label: string; cor: string }[] = [
  { value: 'hortifruti', label: 'Hortifruti', cor: 'bg-green-100 text-green-700' },
  { value: 'carnes', label: 'Carnes', cor: 'bg-red-100 text-red-700' },
  { value: 'laticinios', label: 'Laticínios', cor: 'bg-blue-100 text-blue-700' },
  { value: 'mercearia', label: 'Mercearia', cor: 'bg-amber-100 text-amber-700' },
  { value: 'padaria', label: 'Padaria', cor: 'bg-orange-100 text-orange-700' },
  { value: 'limpeza', label: 'Limpeza', cor: 'bg-cyan-100 text-cyan-700' },
  { value: 'bebidas', label: 'Bebidas', cor: 'bg-purple-100 text-purple-700' },
  { value: 'outros', label: 'Outros', cor: 'bg-slate-100 text-slate-700' },
];

const statusTabs = [
  { id: 'ativa', label: 'Ativas' },
  { id: 'concluida', label: 'Concluídas' },
  { id: 'arquivada', label: 'Arquivadas' },
];

export function ListaCompras() {
  const {
    listasCompras,
    addListaCompras,
    updateListaCompras,
    deleteListaCompras,
    toggleItemComprado,
    addItemToLista,
    removeItemFromLista,
  } = useStore();

  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<StatusLista>('ativa');
  const [expandedLista, setExpandedLista] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [addItemModalOpen, setAddItemModalOpen] = useState(false);
  const [selectedListaId, setSelectedListaId] = useState<string | null>(null);
  const [novaListaNome, setNovaListaNome] = useState('');
  const [newItem, setNewItem] = useState<Partial<ItemCompra>>({
    nome: '',
    quantidade: 1,
    unidade: 'unidades',
    categoria: 'mercearia',
    preco: undefined,
  });

  // AI Shopping Assistant state
  const [insights, setInsights] = useState<ShoppingInsight[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [dismissedInsights, setDismissedInsights] = useState<Set<string>>(new Set());

  // Get active lists for analysis
  const listasAtivas = listasCompras.filter((l) => l.status === 'ativa');
  const todosItensAtivos = listasAtivas.flatMap((l) => l.itens);
  const listasConcluidas = listasCompras.filter((l) => l.status === 'concluida');

  // Analyze shopping list with AI
  const handleAnalyzeWithAI = async () => {
    if (todosItensAtivos.length === 0) {
      showToast('Adicione itens à lista para analisar', 'error');
      return;
    }

    setIsAnalyzing(true);
    setDismissedInsights(new Set());

    try {
      const result = await analyzeShoppingList(todosItensAtivos, listasConcluidas);
      setInsights(result);
      if (result.length > 0) {
        showToast(`${result.length} insight${result.length > 1 ? 's' : ''} encontrado${result.length > 1 ? 's' : ''}!`, 'success');
      } else {
        showToast('Nenhum insight encontrado para esta lista', 'info');
      }
    } catch (error) {
      showToast('Erro ao analisar lista', 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Dismiss an insight
  const handleDismissInsight = (index: number) => {
    setDismissedInsights((prev) => new Set([...prev, `${index}`]));
  };

  // Filter visible insights
  const visibleInsights = insights.filter((_, index) => !dismissedInsights.has(`${index}`));

  const listasFiltradas = listasCompras.filter((l) => l.status === activeTab);

  const handleCreateLista = () => {
    if (!novaListaNome) return;

    const novaLista: ListaComprasType = {
      id: Date.now().toString(),
      nome: novaListaNome,
      dataCriacao: new Date().toISOString(),
      itens: [],
      status: 'ativa',
    };

    addListaCompras(novaLista);
    setModalOpen(false);
    setNovaListaNome('');
  };

  const handleAddItem = () => {
    if (!selectedListaId || !newItem.nome) return;

    const item: ItemCompra = {
      id: Date.now().toString(),
      nome: newItem.nome,
      quantidade: newItem.quantidade || 1,
      unidade: newItem.unidade || 'unidades',
      categoria: newItem.categoria || 'mercearia',
      comprado: false,
      preco: newItem.preco,
    };

    addItemToLista(selectedListaId, item);
    setAddItemModalOpen(false);
    setNewItem({ nome: '', quantidade: 1, unidade: 'unidades', categoria: 'mercearia', preco: undefined });
  };

  const handleConcluirLista = (listaId: string) => {
    const lista = listasCompras.find((l) => l.id === listaId);
    const valorTotal = lista ? getValorEstimado(lista.itens) : undefined;

    updateListaCompras(listaId, {
      status: 'concluida',
      dataCompra: new Date().toISOString(),
      valorTotal: valorTotal || undefined,
    });
  };

  const handleArquivarLista = (listaId: string) => {
    updateListaCompras(listaId, { status: 'arquivada' });
  };

  // Share list function
  const handleShareLista = async (lista: ListaComprasType) => {
    const itensNaoComprados = lista.itens.filter((i) => !i.comprado);
    const itensComprados = lista.itens.filter((i) => i.comprado);

    let shareText = `📋 ${lista.nome}\n\n`;

    if (itensNaoComprados.length > 0) {
      shareText += `🔲 A comprar:\n`;
      itensNaoComprados.forEach((item) => {
        shareText += `  • ${item.nome} (${item.quantidade} ${item.unidade})\n`;
      });
    }

    if (itensComprados.length > 0) {
      shareText += `\n✅ Comprados:\n`;
      itensComprados.forEach((item) => {
        shareText += `  • ${item.nome} (${item.quantidade} ${item.unidade})\n`;
      });
    }

    shareText += `\n📊 ${itensComprados.length}/${lista.itens.length} itens comprados`;

    // Try Web Share API first (mobile)
    if (navigator.share) {
      try {
        await navigator.share({
          title: lista.nome,
          text: shareText,
        });
        showToast('Lista compartilhada!', 'success');
      } catch (err) {
        // User cancelled or error - fall back to clipboard
        if ((err as Error).name !== 'AbortError') {
          await copyToClipboard(shareText);
        }
      }
    } else {
      // Fall back to clipboard
      await copyToClipboard(shareText);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Lista copiada para a área de transferência!', 'success');
    } catch {
      showToast('Erro ao copiar lista', 'error');
    }
  };

  const getItensPorCategoria = (itens: ItemCompra[]) => {
    const grupos: Record<CategoriaCompra, ItemCompra[]> = {
      hortifruti: [],
      carnes: [],
      laticinios: [],
      mercearia: [],
      padaria: [],
      limpeza: [],
      bebidas: [],
      outros: [],
    };

    itens.forEach((item) => {
      grupos[item.categoria].push(item);
    });

    return Object.entries(grupos).filter(([_, items]) => items.length > 0);
  };

  const getProgresso = (itens: ItemCompra[]) => {
    if (itens.length === 0) return 0;
    const comprados = itens.filter((i) => i.comprado).length;
    return Math.round((comprados / itens.length) * 100);
  };

  const getValorEstimado = (itens: ItemCompra[]) => {
    const total = itens.reduce((sum, item) => {
      if (item.preco) {
        return sum + (item.preco * item.quantidade);
      }
      // Try to get average price from history
      const history = getPriceHistory(item.nome, listasConcluidas);
      if (history) {
        return sum + (history.avgPrice * item.quantidade);
      }
      return sum;
    }, 0);
    return total;
  };

  return (
    <div>
      <Header title="Lista de Compras" />

      <div className="page-content">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
          <Tabs
            tabs={statusTabs}
            activeTab={activeTab}
            onChange={(id) => setActiveTab(id as StatusLista)}
          />
          <Button onClick={() => setModalOpen(true)} icon={<Plus className="w-4 h-4" />}>
            Nova lista
          </Button>
        </div>

        {/* AI Analysis Button */}
        {activeTab === 'ativa' && (
          <Card className="mb-4 bg-gradient-to-r from-violet-50 to-purple-50 border-violet-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-violet-100 rounded-lg flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-violet-600" />
                </div>
                <div>
                  <p className="font-medium text-violet-800">Assistente de Compras</p>
                  <p className="text-sm text-violet-600">
                    Analise sua lista para dicas de economia e sugestões
                  </p>
                </div>
              </div>
              <Button
                onClick={handleAnalyzeWithAI}
                disabled={isAnalyzing}
                variant="secondary"
                size="sm"
                className="bg-violet-100 hover:bg-violet-200 text-violet-700 border-violet-200"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analisando...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Analisar com IA
                  </>
                )}
              </Button>
            </div>
          </Card>
        )}

        {/* AI Insights */}
        {visibleInsights.length > 0 && (
          <div className="space-y-2 mb-4">
            {visibleInsights.map((insight) => {
              const actualIndex = insights.indexOf(insight);
              const getInsightStyle = () => {
                switch (insight.type) {
                  case 'warning':
                    return {
                      bg: 'bg-amber-50 border-amber-200',
                      icon: <AlertTriangle className="w-5 h-5 text-amber-600" />,
                      titleColor: 'text-amber-800',
                      textColor: 'text-amber-700',
                    };
                  case 'suggestion':
                    return {
                      bg: 'bg-blue-50 border-blue-200',
                      icon: <Lightbulb className="w-5 h-5 text-blue-600" />,
                      titleColor: 'text-blue-800',
                      textColor: 'text-blue-700',
                    };
                  case 'saving':
                    return {
                      bg: 'bg-emerald-50 border-emerald-200',
                      icon: <PiggyBank className="w-5 h-5 text-emerald-600" />,
                      titleColor: 'text-emerald-800',
                      textColor: 'text-emerald-700',
                    };
                }
              };

              const style = getInsightStyle();

              return (
                <Card key={`insight-${actualIndex}`} className={`${style.bg} relative`}>
                  <button
                    onClick={() => handleDismissInsight(actualIndex)}
                    className="absolute top-2 right-2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <div className="flex items-start gap-3 pr-6">
                    {style.icon}
                    <div>
                      <p className={`font-medium ${style.titleColor}`}>{insight.title}</p>
                      <p className={`text-sm ${style.textColor}`}>{insight.description}</p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {listasFiltradas.length === 0 ? (
          <EmptyState
            icon={<ShoppingCart className="w-8 h-8" />}
            title={`Nenhuma lista ${activeTab === 'ativa' ? 'ativa' : activeTab === 'concluida' ? 'concluída' : 'arquivada'}`}
            description={activeTab === 'ativa' ? 'Crie uma nova lista de compras' : undefined}
            action={
              activeTab === 'ativa' && (
                <Button onClick={() => setModalOpen(true)}>Criar lista</Button>
              )
            }
          />
        ) : (
          <div className="space-y-4">
            {listasFiltradas.map((lista) => {
              const isExpanded = expandedLista === lista.id;
              const progresso = getProgresso(lista.itens);
              const itensPorCategoria = getItensPorCategoria(lista.itens);
              const valorEstimado = getValorEstimado(lista.itens);

              return (
                <Card key={lista.id}>
                  <div
                    className="flex items-center justify-between cursor-pointer"
                    onClick={() => setExpandedLista(isExpanded ? null : lista.id)}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-slate-800">{lista.nome}</h3>
                        <Badge variant={lista.status === 'ativa' ? 'primary' : 'neutral'}>
                          {lista.itens.length} itens
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-sm text-slate-500">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {format(new Date(lista.dataCriacao), "d 'de' MMM", { locale: ptBR })}
                        </div>
                        {valorEstimado > 0 && (
                          <span className="flex items-center gap-1 text-emerald-600">
                            <DollarSign className="w-3 h-3" />
                            R$ {valorEstimado.toFixed(2)}
                            {lista.status === 'ativa' && (
                              <span className="text-xs text-slate-400">(estimado)</span>
                            )}
                          </span>
                        )}
                        {lista.valorTotal && lista.valorTotal !== valorEstimado && (
                          <span className="text-emerald-600">
                            Total: R$ {lista.valorTotal.toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>

                    {lista.status === 'ativa' && lista.itens.length > 0 && (
                      <div className="flex items-center gap-3 mr-4">
                        <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 transition-all"
                            style={{ width: `${progresso}%` }}
                          />
                        </div>
                        <span className="text-sm text-slate-500">{progresso}%</span>
                      </div>
                    )}

                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slate-400" />
                    )}
                  </div>

                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-slate-100">
                      {lista.itens.length === 0 ? (
                        <p className="text-sm text-slate-500 text-center py-4">
                          Lista vazia
                        </p>
                      ) : (
                        <div className="space-y-4">
                          {itensPorCategoria.map(([categoria, itens]) => {
                            const catInfo = categoriasCompra.find((c) => c.value === categoria);
                            return (
                              <div key={categoria}>
                                <h4 className={`text-xs font-medium uppercase mb-2 ${catInfo?.cor.split(' ')[1]}`}>
                                  {catInfo?.label}
                                </h4>
                                <div className="space-y-1">
                                  {itens.map((item) => {
                                    const priceHistory = getPriceHistory(
                                      item.nome,
                                      listasConcluidas,
                                      item.preco
                                    );

                                    return (
                                      <div
                                        key={item.id}
                                        className={`flex items-center justify-between p-2 rounded-lg ${
                                          item.comprado ? 'bg-emerald-50' : 'bg-slate-50'
                                        }`}
                                      >
                                        <div className="flex items-center gap-3">
                                          <Checkbox
                                            label=""
                                            checked={item.comprado}
                                            onChange={() => toggleItemComprado(lista.id, item.id)}
                                            disabled={lista.status !== 'ativa'}
                                          />
                                          <div className="flex flex-col">
                                            <span
                                              className={`text-sm ${
                                                item.comprado
                                                  ? 'line-through text-slate-400'
                                                  : 'text-slate-700'
                                              }`}
                                            >
                                              {item.quantidade} {item.unidade} de {item.nome}
                                            </span>
                                            {/* Price display with history */}
                                            {(item.preco || priceHistory) && (
                                              <div className="flex items-center gap-2 mt-0.5">
                                                {item.preco && (
                                                  <span className="text-xs font-medium text-emerald-600 flex items-center gap-0.5">
                                                    <DollarSign className="w-3 h-3" />
                                                    R$ {item.preco.toFixed(2)}
                                                  </span>
                                                )}
                                                {priceHistory && item.preco && (
                                                  <span
                                                    className={`text-xs flex items-center gap-0.5 ${
                                                      priceHistory.trend === 'up'
                                                        ? 'text-red-500'
                                                        : priceHistory.trend === 'down'
                                                        ? 'text-emerald-500'
                                                        : 'text-slate-400'
                                                    }`}
                                                    title={`Média: R$ ${priceHistory.avgPrice.toFixed(2)} | Min: R$ ${priceHistory.minPrice.toFixed(2)} | Max: R$ ${priceHistory.maxPrice.toFixed(2)} | ${priceHistory.count} registro(s)`}
                                                  >
                                                    {priceHistory.trend === 'up' ? (
                                                      <>
                                                        <TrendingUp className="w-3 h-3" />
                                                        <span>+{(((item.preco - priceHistory.avgPrice) / priceHistory.avgPrice) * 100).toFixed(0)}%</span>
                                                      </>
                                                    ) : priceHistory.trend === 'down' ? (
                                                      <>
                                                        <TrendingDown className="w-3 h-3" />
                                                        <span>{(((item.preco - priceHistory.avgPrice) / priceHistory.avgPrice) * 100).toFixed(0)}%</span>
                                                      </>
                                                    ) : (
                                                      <>
                                                        <Minus className="w-3 h-3" />
                                                        <span>estável</span>
                                                      </>
                                                    )}
                                                  </span>
                                                )}
                                                {priceHistory && !item.preco && (
                                                  <span
                                                    className="text-xs text-slate-400"
                                                    title={`Última compra: R$ ${priceHistory.lastPrice?.toFixed(2)}`}
                                                  >
                                                    Média: R$ {priceHistory.avgPrice.toFixed(2)}
                                                  </span>
                                                )}
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          {lista.status === 'ativa' && (
                                            <button
                                              onClick={() => removeItemFromLista(lista.id, item.id)}
                                              className="text-slate-400 hover:text-red-500"
                                            >
                                              <Trash2 className="w-4 h-4" />
                                            </button>
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {lista.status === 'ativa' && (
                        <div className="flex gap-2 mt-4 pt-4 border-t border-slate-100">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setSelectedListaId(lista.id);
                              setAddItemModalOpen(true);
                            }}
                            icon={<Plus className="w-4 h-4" />}
                          >
                            Adicionar item
                          </Button>
                          <Button
                            variant="success"
                            size="sm"
                            onClick={() => handleConcluirLista(lista.id)}
                            icon={<Check className="w-4 h-4" />}
                          >
                            Concluir
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleShareLista(lista)}
                            icon={<Share2 className="w-4 h-4" />}
                          >
                            Compartilhar
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleArquivarLista(lista.id)}
                            icon={<Archive className="w-4 h-4" />}
                          >
                            Arquivar
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Nova Lista */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nova Lista de Compras"
      >
        <div className="space-y-4">
          <Input
            label="Nome da lista"
            value={novaListaNome}
            onChange={(e) => setNovaListaNome(e.target.value)}
            placeholder="Ex: Compras da semana"
          />
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setModalOpen(false)} className="flex-1">
              Cancelar
            </Button>
            <Button onClick={handleCreateLista} className="flex-1">
              Criar
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal Adicionar Item */}
      <Modal
        isOpen={addItemModalOpen}
        onClose={() => setAddItemModalOpen(false)}
        title="Adicionar Item"
      >
        <div className="space-y-4">
          <Input
            label="Nome do item"
            value={newItem.nome || ''}
            onChange={(e) => setNewItem({ ...newItem, nome: e.target.value })}
            placeholder="Ex: Leite"
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Quantidade"
              type="number"
              value={newItem.quantidade || 1}
              onChange={(e) => setNewItem({ ...newItem, quantidade: parseFloat(e.target.value) })}
            />
            <Input
              label="Unidade"
              value={newItem.unidade || ''}
              onChange={(e) => setNewItem({ ...newItem, unidade: e.target.value })}
              placeholder="Ex: litros"
            />
          </div>
          <Select
            label="Categoria"
            value={newItem.categoria || 'mercearia'}
            onChange={(e) => setNewItem({ ...newItem, categoria: e.target.value as CategoriaCompra })}
            options={categoriasCompra.map((c) => ({ value: c.value, label: c.label }))}
          />
          <div>
            <Input
              label="Preço (opcional)"
              type="number"
              step="0.01"
              min="0"
              value={newItem.preco || ''}
              onChange={(e) => setNewItem({ ...newItem, preco: e.target.value ? parseFloat(e.target.value) : undefined })}
              placeholder="R$ 0,00"
            />
            {/* Show price history hint when typing item name */}
            {newItem.nome && (() => {
              const history = getPriceHistory(newItem.nome, listasConcluidas);
              if (history) {
                return (
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <DollarSign className="w-3 h-3" />
                    Última compra: R$ {history.lastPrice?.toFixed(2)} | Média: R$ {history.avgPrice.toFixed(2)}
                  </p>
                );
              }
              return null;
            })()}
          </div>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={() => setAddItemModalOpen(false)}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button onClick={handleAddItem} className="flex-1">
              Adicionar
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
