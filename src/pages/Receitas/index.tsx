import { useState } from 'react';
import {
  Plus,
  Search,
  Clock,
  Users,
  Heart,
  Link as LinkIcon,
  ChevronRight,
  Edit2,
  Trash2,
  Star,
} from 'lucide-react';
import { Header } from '../../components/layout';
import {
  Card,
  Button,
  Badge,
  Modal,
  Input,
  Textarea,
  Select,
  Tabs,
  EmptyState,
} from '../../components/ui';
import { useStore } from '../../stores/useStore';
import { Receita, Ingrediente, CategoriaReceita, CategoriaCompra } from '../../types';

const categoriasTabs = [
  { id: 'todas', label: 'Todas' },
  { id: 'prato_principal', label: 'Pratos' },
  { id: 'salada', label: 'Saladas' },
  { id: 'sobremesa', label: 'Sobremesas' },
  { id: 'lanche', label: 'Lanches' },
  { id: 'bebida', label: 'Bebidas' },
];

const categoriasReceita: { value: CategoriaReceita; label: string }[] = [
  { value: 'prato_principal', label: 'Prato Principal' },
  { value: 'entrada', label: 'Entrada' },
  { value: 'salada', label: 'Salada' },
  { value: 'sopa', label: 'Sopa' },
  { value: 'sobremesa', label: 'Sobremesa' },
  { value: 'lanche', label: 'Lanche' },
  { value: 'bebida', label: 'Bebida' },
];

const categoriasCompra: { value: CategoriaCompra; label: string }[] = [
  { value: 'hortifruti', label: 'Hortifruti' },
  { value: 'carnes', label: 'Carnes' },
  { value: 'laticinios', label: 'Laticínios' },
  { value: 'mercearia', label: 'Mercearia' },
  { value: 'padaria', label: 'Padaria' },
  { value: 'bebidas', label: 'Bebidas' },
  { value: 'outros', label: 'Outros' },
];

export function Receitas() {
  const { receitas, addReceita, updateReceita, deleteReceita, toggleFavorita } = useStore();
  const [activeTab, setActiveTab] = useState('todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedReceita, setSelectedReceita] = useState<Receita | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [importUrl, setImportUrl] = useState('');
  const [importing, setImporting] = useState(false);

  const [formData, setFormData] = useState<Partial<Receita>>({
    nome: '',
    descricao: '',
    categoria: 'prato_principal',
    tempoPreparo: 30,
    porcoes: 4,
    ingredientes: [],
    modoPreparo: [''],
    favorita: false,
  });

  const [newIngrediente, setNewIngrediente] = useState<Partial<Ingrediente>>({
    nome: '',
    quantidade: 1,
    unidade: '',
    categoria: 'mercearia',
  });

  const receitasFiltradas = receitas.filter((r) => {
    const matchCategoria = activeTab === 'todas' || r.categoria === activeTab;
    const matchSearch =
      !searchQuery ||
      r.nome.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.descricao?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategoria && matchSearch;
  });

  const handleOpenModal = (receita?: Receita) => {
    if (receita) {
      setEditingId(receita.id);
      setFormData(receita);
    } else {
      setEditingId(null);
      setFormData({
        nome: '',
        descricao: '',
        categoria: 'prato_principal',
        tempoPreparo: 30,
        porcoes: 4,
        ingredientes: [],
        modoPreparo: [''],
        favorita: false,
      });
    }
    setModalOpen(true);
  };

  const handleViewDetail = (receita: Receita) => {
    setSelectedReceita(receita);
    setDetailModalOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.nome) return;

    if (editingId) {
      updateReceita(editingId, formData);
    } else {
      const novaReceita: Receita = {
        id: Date.now().toString(),
        nome: formData.nome,
        descricao: formData.descricao,
        categoria: formData.categoria || 'prato_principal',
        tempoPreparo: formData.tempoPreparo || 30,
        porcoes: formData.porcoes || 4,
        ingredientes: formData.ingredientes || [],
        modoPreparo: formData.modoPreparo?.filter((p) => p.trim()) || [],
        favorita: formData.favorita || false,
      };
      addReceita(novaReceita);
    }
    setModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta receita?')) {
      deleteReceita(id);
      setDetailModalOpen(false);
    }
  };

  const handleImport = async () => {
    if (!importUrl) return;
    setImporting(true);

    // Simular importação de receita
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const receitaImportada: Receita = {
      id: Date.now().toString(),
      nome: 'Receita Importada',
      descricao: 'Receita importada automaticamente via URL',
      categoria: 'prato_principal',
      tempoPreparo: 45,
      porcoes: 4,
      ingredientes: [
        { nome: 'Ingrediente 1', quantidade: 200, unidade: 'g', categoria: 'mercearia' },
        { nome: 'Ingrediente 2', quantidade: 2, unidade: 'unidades', categoria: 'hortifruti' },
      ],
      modoPreparo: [
        'Passo 1: Prepare os ingredientes',
        'Passo 2: Misture tudo',
        'Passo 3: Cozinhe por 30 minutos',
        'Passo 4: Sirva quente',
      ],
      fonte: importUrl,
      favorita: false,
    };

    addReceita(receitaImportada);
    setImporting(false);
    setImportModalOpen(false);
    setImportUrl('');
  };

  const addIngrediente = () => {
    if (!newIngrediente.nome || !newIngrediente.unidade) return;
    setFormData({
      ...formData,
      ingredientes: [
        ...(formData.ingredientes || []),
        newIngrediente as Ingrediente,
      ],
    });
    setNewIngrediente({ nome: '', quantidade: 1, unidade: '', categoria: 'mercearia' });
  };

  const removeIngrediente = (index: number) => {
    setFormData({
      ...formData,
      ingredientes: formData.ingredientes?.filter((_, i) => i !== index),
    });
  };

  const updatePasso = (index: number, value: string) => {
    const newPassos = [...(formData.modoPreparo || [])];
    newPassos[index] = value;
    setFormData({ ...formData, modoPreparo: newPassos });
  };

  const addPasso = () => {
    setFormData({ ...formData, modoPreparo: [...(formData.modoPreparo || []), ''] });
  };

  const removePasso = (index: number) => {
    setFormData({
      ...formData,
      modoPreparo: formData.modoPreparo?.filter((_, i) => i !== index),
    });
  };

  return (
    <div>
      <Header title="Receitas" showSearch onSearch={setSearchQuery} />

      <div className="page-content">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
          <Tabs
            tabs={categoriasTabs}
            activeTab={activeTab}
            onChange={setActiveTab}
            className="w-full sm:w-auto overflow-x-auto"
          />
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={() => setImportModalOpen(true)}
              icon={<LinkIcon className="w-4 h-4" />}
            >
              Importar
            </Button>
            <Button onClick={() => handleOpenModal()} icon={<Plus className="w-4 h-4" />}>
              Nova
            </Button>
          </div>
        </div>

        {receitasFiltradas.length === 0 ? (
          <EmptyState
            icon={<Search className="w-8 h-8" />}
            title="Nenhuma receita encontrada"
            description={
              searchQuery
                ? 'Tente buscar com outros termos'
                : 'Comece adicionando suas receitas favoritas'
            }
            action={!searchQuery && <Button onClick={() => handleOpenModal()}>Adicionar receita</Button>}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {receitasFiltradas.map((receita) => (
              <Card
                key={receita.id}
                hover
                onClick={() => handleViewDetail(receita)}
                className="cursor-pointer"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-slate-800">{receita.nome}</h3>
                      {receita.favorita && (
                        <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                      )}
                    </div>
                    {receita.descricao && (
                      <p className="text-sm text-slate-500 mt-1 line-clamp-2">
                        {receita.descricao}
                      </p>
                    )}
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-400" />
                </div>

                <div className="flex items-center gap-4 mt-3 text-sm text-slate-500">
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {receita.tempoPreparo} min
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {receita.porcoes} porções
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-3">
                  <Badge variant="primary">{receita.categoria.replace('_', ' ')}</Badge>
                  <Badge variant="neutral">{receita.ingredientes.length} ingredientes</Badge>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Modal de Detalhes */}
      <Modal
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        title={selectedReceita?.nome || ''}
        size="xl"
      >
        {selectedReceita && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-sm text-slate-500">
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {selectedReceita.tempoPreparo} min
                </div>
                <div className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  {selectedReceita.porcoes} porções
                </div>
                <Badge variant="primary">
                  {selectedReceita.categoria.replace('_', ' ')}
                </Badge>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleFavorita(selectedReceita.id)}
                  icon={
                    <Heart
                      className={`w-4 h-4 ${
                        selectedReceita.favorita ? 'fill-red-500 text-red-500' : ''
                      }`}
                    />
                  }
                >
                  {selectedReceita.favorita ? 'Favorito' : 'Favoritar'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setDetailModalOpen(false);
                    handleOpenModal(selectedReceita);
                  }}
                  icon={<Edit2 className="w-4 h-4" />}
                >
                  Editar
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(selectedReceita.id)}
                  icon={<Trash2 className="w-4 h-4 text-red-500" />}
                />
              </div>
            </div>

            {selectedReceita.descricao && (
              <p className="text-slate-600">{selectedReceita.descricao}</p>
            )}

            <div>
              <h4 className="font-semibold text-slate-800 mb-3">Ingredientes</h4>
              <ul className="space-y-2">
                {selectedReceita.ingredientes.map((ing, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <span className="w-2 h-2 bg-blue-500 rounded-full" />
                    <span>
                      {ing.quantidade} {ing.unidade} de {ing.nome}
                    </span>
                    <Badge variant="neutral" className="text-xs">
                      {ing.categoria}
                    </Badge>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-slate-800 mb-3">Modo de Preparo</h4>
              <ol className="space-y-3">
                {selectedReceita.modoPreparo.map((passo, i) => (
                  <li key={i} className="flex gap-3 text-sm">
                    <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-medium shrink-0">
                      {i + 1}
                    </span>
                    <span className="text-slate-600">{passo}</span>
                  </li>
                ))}
              </ol>
            </div>

            {selectedReceita.fonte && (
              <p className="text-xs text-slate-400">
                Fonte: {selectedReceita.fonte}
              </p>
            )}
          </div>
        )}
      </Modal>

      {/* Modal de Cadastro/Edição */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Editar Receita' : 'Nova Receita'}
        size="xl"
      >
        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Nome da receita"
              value={formData.nome || ''}
              onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
              placeholder="Ex: Frango grelhado"
              className="col-span-2"
            />
            <Select
              label="Categoria"
              value={formData.categoria || 'prato_principal'}
              onChange={(e) =>
                setFormData({ ...formData, categoria: e.target.value as CategoriaReceita })
              }
              options={categoriasReceita}
            />
            <div className="grid grid-cols-2 gap-2">
              <Input
                label="Tempo (min)"
                type="number"
                value={formData.tempoPreparo || 30}
                onChange={(e) =>
                  setFormData({ ...formData, tempoPreparo: parseInt(e.target.value) })
                }
              />
              <Input
                label="Porções"
                type="number"
                value={formData.porcoes || 4}
                onChange={(e) =>
                  setFormData({ ...formData, porcoes: parseInt(e.target.value) })
                }
              />
            </div>
          </div>

          <Textarea
            label="Descrição"
            value={formData.descricao || ''}
            onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
            placeholder="Breve descrição da receita..."
          />

          {/* Ingredientes */}
          <div>
            <label className="label">Ingredientes</label>
            <div className="space-y-2 mb-3">
              {formData.ingredientes?.map((ing, i) => (
                <div key={i} className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
                  <span className="flex-1 text-sm">
                    {ing.quantidade} {ing.unidade} de {ing.nome}
                  </span>
                  <button
                    onClick={() => removeIngrediente(i)}
                    className="text-red-500 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Nome"
                value={newIngrediente.nome || ''}
                onChange={(e) =>
                  setNewIngrediente({ ...newIngrediente, nome: e.target.value })
                }
                className="flex-1"
              />
              <Input
                placeholder="Qtd"
                type="number"
                value={newIngrediente.quantidade || ''}
                onChange={(e) =>
                  setNewIngrediente({ ...newIngrediente, quantidade: parseFloat(e.target.value) })
                }
                className="w-20"
              />
              <Input
                placeholder="Unidade"
                value={newIngrediente.unidade || ''}
                onChange={(e) =>
                  setNewIngrediente({ ...newIngrediente, unidade: e.target.value })
                }
                className="w-24"
              />
              <Button onClick={addIngrediente} size="sm">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Modo de Preparo */}
          <div>
            <label className="label">Modo de Preparo</label>
            <div className="space-y-2">
              {formData.modoPreparo?.map((passo, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-medium shrink-0">
                    {i + 1}
                  </span>
                  <Input
                    value={passo}
                    onChange={(e) => updatePasso(i, e.target.value)}
                    placeholder={`Passo ${i + 1}...`}
                    className="flex-1"
                  />
                  <button
                    onClick={() => removePasso(i)}
                    className="text-red-500 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <Button variant="ghost" onClick={addPasso} size="sm" icon={<Plus className="w-4 h-4" />}>
                Adicionar passo
              </Button>
            </div>
          </div>

          <div className="flex gap-3 pt-4 sticky bottom-0 bg-white">
            <Button variant="secondary" onClick={() => setModalOpen(false)} className="flex-1">
              Cancelar
            </Button>
            <Button onClick={handleSubmit} className="flex-1">
              {editingId ? 'Salvar' : 'Criar'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal de Importação */}
      <Modal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        title="Importar Receita"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Cole o link de uma receita e a IA irá extrair automaticamente os ingredientes
            e modo de preparo.
          </p>
          <Input
            label="URL da receita"
            value={importUrl}
            onChange={(e) => setImportUrl(e.target.value)}
            placeholder="https://exemplo.com/receita"
          />
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={() => setImportModalOpen(false)}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button onClick={handleImport} loading={importing} className="flex-1">
              Importar
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
