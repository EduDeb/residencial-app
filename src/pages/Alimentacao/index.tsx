import { useState } from 'react';
import { format, addDays, startOfWeek, isSameDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  ChevronLeft,
  ChevronRight,
  Users,
  Edit2,
  Coffee,
  UtensilsCrossed,
  Moon,
  Plus,
  Search,
  Clock,
  Heart,
  Star,
  Sparkles,
  BookOpen,
  Calendar,
  RefreshCw,
  Wand2,
} from 'lucide-react';
import { Header } from '../../components/layout';
import {
  Card,
  Button,
  Badge,
  Modal,
  Input,
  Textarea,
  Tabs,
  EmptyState,
  useToast,
} from '../../components/ui';
import { useStore } from '../../stores/useStore';
import { Cardapio, Refeicao, Receita, CategoriaReceita } from '../../types';
import { importRecipeFromUrl } from '../../services/ai/recipeImporter';
import { suggestMenu } from '../../services/ai/menuSuggester';

const mainTabs = [
  { id: 'cardapio', label: 'Cardápio', icon: <Calendar className="w-4 h-4" /> },
  { id: 'receitas', label: 'Receitas', icon: <BookOpen className="w-4 h-4" /> },
];

const refeicoes = [
  { key: 'cafeDaManha', label: 'Café', suggestKey: 'cafeDaManha', icon: Coffee, color: 'bg-amber-100 text-amber-600' },
  { key: 'almoco', label: 'Almoço', suggestKey: 'almoco', icon: UtensilsCrossed, color: 'bg-orange-100 text-orange-600' },
  { key: 'jantar', label: 'Jantar', suggestKey: 'jantar', icon: Moon, color: 'bg-indigo-100 text-indigo-600' },
];

const categoriasReceita: { value: CategoriaReceita; label: string }[] = [
  { value: 'prato_principal', label: 'Prato Principal' },
  { value: 'salada', label: 'Salada' },
  { value: 'sopa', label: 'Sopa' },
  { value: 'sobremesa', label: 'Sobremesa' },
  { value: 'lanche', label: 'Lanche' },
  { value: 'bebida', label: 'Bebida' },
];

interface MenuSuggestions {
  cafeDaManha: string[];
  almoco: string[];
  jantar: string[];
}

export function Alimentacao() {
  const { cardapios, updateCardapio, receitas, addReceita, toggleFavorita } = useStore();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('cardapio');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [cardapioModalOpen, setCardapioModalOpen] = useState(false);
  const [receitaModalOpen, setReceitaModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [suggestionModalOpen, setSuggestionModalOpen] = useState(false);
  const [selectedCardapio, setSelectedCardapio] = useState<Cardapio | null>(null);

  // Form states
  const [cardapioForm, setCardapioForm] = useState<Partial<Cardapio>>({});
  const [receitaForm, setReceitaForm] = useState<Partial<Receita>>({
    nome: '',
    categoria: 'prato_principal',
    tempoPreparo: 30,
    porcoes: 4,
    ingredientes: [],
    modoPreparo: [''],
  });
  const [importUrl, setImportUrl] = useState('');
  const [importing, setImporting] = useState(false);

  // AI suggestions state
  const [suggestions, setSuggestions] = useState<MenuSuggestions | null>(null);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  // Cardápio logic
  const startOfCurrentWeek = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(startOfCurrentWeek, i));

  const goToPreviousWeek = () => setCurrentDate(addDays(currentDate, -7));
  const goToNextWeek = () => setCurrentDate(addDays(currentDate, 7));

  const getCardapioForDate = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return cardapios.find((c) => c.data === dateStr);
  };

  const handleOpenCardapioModal = (cardapio: Cardapio) => {
    setSelectedCardapio(cardapio);
    setCardapioForm({
      cafeDaManha: cardapio.cafeDaManha || { descricao: '' },
      almoco: cardapio.almoco || { descricao: '' },
      jantar: cardapio.jantar || { descricao: '' },
      temConvidados: cardapio.temConvidados,
      numeroConvidados: cardapio.numeroConvidados,
    });
    setSuggestions(null);
    setCardapioModalOpen(true);
  };

  const handleSaveCardapio = () => {
    if (!selectedCardapio) return;
    updateCardapio(selectedCardapio.id, cardapioForm);
    setCardapioModalOpen(false);
    showToast('Cardápio atualizado!');
  };

  const handleGetSuggestions = async () => {
    if (!selectedCardapio) return;
    setLoadingSuggestions(true);

    try {
      const result = await suggestMenu(selectedCardapio.data, receitas, cardapios);
      setSuggestions(result);
      showToast('Sugestões geradas!', 'info');
    } catch (error) {
      showToast('Erro ao gerar sugestões', 'error');
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const handleApplySuggestion = (refeicaoKey: string, suggestion: string) => {
    setCardapioForm({
      ...cardapioForm,
      [refeicaoKey]: { descricao: suggestion },
    });
    showToast('Sugestão aplicada!');
  };

  // Receitas logic
  const receitasFiltradas = receitas.filter((r) => {
    if (!searchQuery) return true;
    return r.nome.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const handleSaveReceita = () => {
    if (!receitaForm.nome) return;
    const novaReceita: Receita = {
      id: Date.now().toString(),
      nome: receitaForm.nome,
      descricao: receitaForm.descricao,
      categoria: receitaForm.categoria || 'prato_principal',
      tempoPreparo: receitaForm.tempoPreparo || 30,
      porcoes: receitaForm.porcoes || 4,
      ingredientes: receitaForm.ingredientes || [],
      modoPreparo: receitaForm.modoPreparo?.filter((p) => p.trim()) || [],
      favorita: false,
    };
    addReceita(novaReceita);
    setReceitaModalOpen(false);
    setReceitaForm({ nome: '', categoria: 'prato_principal', tempoPreparo: 30, porcoes: 4, ingredientes: [], modoPreparo: [''] });
    showToast('Receita adicionada!');
  };

  const handleImport = async () => {
    if (!importUrl) return;
    setImporting(true);

    try {
      const receitaImportada = await importRecipeFromUrl(importUrl);
      addReceita(receitaImportada);
      setImportModalOpen(false);
      setImportUrl('');
      showToast('Receita importada com sucesso!');
    } catch (error) {
      showToast('Erro ao importar receita. Verifique a URL.', 'error');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div>
      <Header title="Alimentação" />

      <div className="page-content">
        {/* Tabs principais */}
        <div className="flex items-center justify-between mb-4">
          <Tabs tabs={mainTabs} activeTab={activeTab} onChange={setActiveTab} />

          {activeTab === 'receitas' && (
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setImportModalOpen(true)}
                icon={<Sparkles className="w-4 h-4" />}
              >
                IA
              </Button>
              <Button size="sm" onClick={() => setReceitaModalOpen(true)} icon={<Plus className="w-4 h-4" />}>
                Nova
              </Button>
            </div>
          )}
        </div>

        {/* Conteúdo do Cardápio */}
        {activeTab === 'cardapio' && (
          <div className="space-y-4">
            {/* Navegação da semana */}
            <Card>
              <div className="flex items-center justify-between">
                <button onClick={goToPreviousWeek} className="p-2 rounded-lg hover:bg-slate-100">
                  <ChevronLeft className="w-5 h-5 text-slate-600" />
                </button>
                <div className="text-center">
                  <p className="font-semibold text-slate-800">
                    {format(weekDays[0], "d 'de' MMM", { locale: ptBR })} - {format(weekDays[6], "d 'de' MMM", { locale: ptBR })}
                  </p>
                </div>
                <button onClick={goToNextWeek} className="p-2 rounded-lg hover:bg-slate-100">
                  <ChevronRight className="w-5 h-5 text-slate-600" />
                </button>
              </div>
            </Card>

            {/* Grade da semana */}
            {weekDays.map((day) => {
              const cardapio = getCardapioForDate(day);
              const isToday = isSameDay(day, new Date());

              return (
                <Card key={day.toISOString()} className={isToday ? 'ring-2 ring-blue-500' : ''}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex flex-col items-center justify-center ${isToday ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-600'}`}>
                        <span className="text-[10px] font-medium uppercase">{format(day, 'EEE', { locale: ptBR })}</span>
                        <span className="text-sm font-bold">{format(day, 'd')}</span>
                      </div>
                      <div>
                        <p className="font-medium text-slate-800 capitalize text-sm">{format(day, 'EEEE', { locale: ptBR })}</p>
                        {cardapio?.temConvidados && (
                          <div className="flex items-center gap-1 text-amber-600 text-xs">
                            <Users className="w-3 h-3" />
                            {cardapio.numeroConvidados} convidados
                          </div>
                        )}
                      </div>
                    </div>
                    {cardapio && (
                      <Button variant="ghost" size="sm" onClick={() => handleOpenCardapioModal(cardapio)} icon={<Edit2 className="w-4 h-4" />} />
                    )}
                  </div>

                  {cardapio ? (
                    <div className="grid grid-cols-3 gap-2">
                      {refeicoes.map((refeicao) => {
                        const ref = cardapio[refeicao.key as keyof Cardapio] as Refeicao | undefined;
                        return (
                          <div key={refeicao.key} className="p-2 bg-slate-50 rounded-lg">
                            <div className={`w-5 h-5 rounded ${refeicao.color} flex items-center justify-center mb-1`}>
                              <refeicao.icon className="w-3 h-3" />
                            </div>
                            <p className="text-[10px] text-slate-500 font-medium">{refeicao.label}</p>
                            <p className="text-xs text-slate-700 line-clamp-2">{ref?.descricao || '-'}</p>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-400 text-center py-2">Não definido</p>
                  )}
                </Card>
              );
            })}
          </div>
        )}

        {/* Conteúdo das Receitas */}
        {activeTab === 'receitas' && (
          <div className="space-y-4">
            {/* Busca */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar receitas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {receitasFiltradas.length === 0 ? (
              <EmptyState
                icon={<BookOpen className="w-8 h-8" />}
                title="Nenhuma receita"
                description="Adicione suas receitas favoritas"
                action={<Button onClick={() => setReceitaModalOpen(true)}>Adicionar receita</Button>}
              />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {receitasFiltradas.map((receita) => (
                  <Card key={receita.id} className="relative">
                    <button
                      onClick={() => toggleFavorita(receita.id)}
                      className="absolute top-3 right-3"
                    >
                      <Heart className={`w-5 h-5 ${receita.favorita ? 'fill-red-500 text-red-500' : 'text-slate-300'}`} />
                    </button>
                    <div className="pr-8">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-slate-800">{receita.nome}</h3>
                        {receita.favorita && <Star className="w-3 h-3 text-amber-500 fill-amber-500" />}
                      </div>
                      {receita.descricao && (
                        <p className="text-xs text-slate-500 line-clamp-1 mb-2">{receita.descricao}</p>
                      )}
                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {receita.tempoPreparo}min
                        </span>
                        <Badge variant="neutral" className="text-[10px]">{receita.categoria.replace('_', ' ')}</Badge>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal Editar Cardápio com IA */}
      <Modal isOpen={cardapioModalOpen} onClose={() => setCardapioModalOpen(false)} title="Editar Cardápio" size="lg">
        <div className="space-y-4">
          {/* Botão Sugerir com IA */}
          <div className="flex justify-end">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleGetSuggestions}
              loading={loadingSuggestions}
              icon={<Wand2 className="w-4 h-4" />}
            >
              {loadingSuggestions ? 'Gerando...' : 'Sugerir com IA'}
            </Button>
          </div>

          {refeicoes.map((refeicao) => (
            <div key={refeicao.key}>
              <Input
                label={refeicao.label}
                value={(cardapioForm[refeicao.key as keyof Cardapio] as Refeicao)?.descricao || ''}
                onChange={(e) => setCardapioForm({ ...cardapioForm, [refeicao.key]: { descricao: e.target.value } })}
                placeholder={`O que vai ter no ${refeicao.label.toLowerCase()}?`}
              />

              {/* Sugestões da IA */}
              {suggestions && suggestions[refeicao.suggestKey as keyof MenuSuggestions]?.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {suggestions[refeicao.suggestKey as keyof MenuSuggestions].map((suggestion, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleApplySuggestion(refeicao.key, suggestion)}
                      className="px-3 py-1.5 text-xs bg-violet-50 text-violet-700 rounded-full hover:bg-violet-100 transition-colors flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3" />
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          <div className="flex gap-3 pt-2">
            <Button variant="secondary" onClick={() => setCardapioModalOpen(false)} className="flex-1">Cancelar</Button>
            <Button onClick={handleSaveCardapio} className="flex-1">Salvar</Button>
          </div>
        </div>
      </Modal>

      {/* Modal Nova Receita */}
      <Modal isOpen={receitaModalOpen} onClose={() => setReceitaModalOpen(false)} title="Nova Receita" size="lg">
        <div className="space-y-4">
          <Input
            label="Nome"
            value={receitaForm.nome || ''}
            onChange={(e) => setReceitaForm({ ...receitaForm, nome: e.target.value })}
            placeholder="Nome da receita"
          />
          <Textarea
            label="Descrição"
            value={receitaForm.descricao || ''}
            onChange={(e) => setReceitaForm({ ...receitaForm, descricao: e.target.value })}
            placeholder="Breve descrição..."
          />
          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Tempo (min)"
              type="number"
              value={receitaForm.tempoPreparo || 30}
              onChange={(e) => setReceitaForm({ ...receitaForm, tempoPreparo: parseInt(e.target.value) })}
            />
            <Input
              label="Porções"
              type="number"
              value={receitaForm.porcoes || 4}
              onChange={(e) => setReceitaForm({ ...receitaForm, porcoes: parseInt(e.target.value) })}
            />
            <div>
              <label className="label">Categoria</label>
              <select
                className="input"
                value={receitaForm.categoria}
                onChange={(e) => setReceitaForm({ ...receitaForm, categoria: e.target.value as CategoriaReceita })}
              >
                {categoriasReceita.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" onClick={() => setReceitaModalOpen(false)} className="flex-1">Cancelar</Button>
            <Button onClick={handleSaveReceita} className="flex-1">Salvar</Button>
          </div>
        </div>
      </Modal>

      {/* Modal Importar com IA */}
      <Modal isOpen={importModalOpen} onClose={() => setImportModalOpen(false)} title="Importar com IA">
        <div className="space-y-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-blue-600" />
              <span className="font-medium text-blue-800">Importação Inteligente</span>
            </div>
            <p className="text-sm text-blue-700">
              Cole o link de uma receita e a IA irá extrair automaticamente os ingredientes e modo de preparo.
            </p>
          </div>
          <Input
            label="URL da receita"
            value={importUrl}
            onChange={(e) => setImportUrl(e.target.value)}
            placeholder="https://exemplo.com/receita"
          />
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setImportModalOpen(false)} className="flex-1">Cancelar</Button>
            <Button onClick={handleImport} loading={importing} className="flex-1" icon={<Sparkles className="w-4 h-4" />}>
              {importing ? 'Analisando...' : 'Importar'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
