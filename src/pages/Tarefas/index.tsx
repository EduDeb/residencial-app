import { useState, useMemo } from 'react';
import {
  Plus,
  Filter,
  CheckCircle2,
  Clock,
  PlayCircle,
  MoreVertical,
  Edit2,
  Trash2,
  Search,
  GripVertical,
  List,
  Calendar,
} from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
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
  Avatar,
  CalendarView,
} from '../../components/ui';
import { useStore } from '../../stores/useStore';
import { Tarefa, StatusTarefa, Prioridade, Frequencia, CategoriaTarefa } from '../../types';

const statusTabs = [
  { id: 'todas', label: 'Todas' },
  { id: 'pendente', label: 'Pendentes' },
  { id: 'em_andamento', label: 'Em andamento' },
  { id: 'concluida', label: 'Concluídas' },
];

const prioridades: { value: Prioridade; label: string }[] = [
  { value: 'baixa', label: 'Baixa' },
  { value: 'media', label: 'Média' },
  { value: 'alta', label: 'Alta' },
];

const frequencias: { value: Frequencia; label: string }[] = [
  { value: 'diaria', label: 'Diária' },
  { value: 'semanal', label: 'Semanal' },
  { value: 'mensal', label: 'Mensal' },
  { value: 'unica', label: 'Única' },
];

const categorias: { value: CategoriaTarefa; label: string }[] = [
  { value: 'limpeza', label: 'Limpeza' },
  { value: 'cozinha', label: 'Cozinha' },
  { value: 'jardim', label: 'Jardim' },
  { value: 'manutencao', label: 'Manutenção' },
  { value: 'outros', label: 'Outros' },
];

// Sortable Task Item Component
function SortableTarefaItem({
  tarefa,
  funcionario,
  onStatusChange,
  onEdit,
  onDelete,
  menuOpen,
  setMenuOpen,
  disabled,
}: {
  tarefa: Tarefa;
  funcionario?: { nome: string };
  onStatusChange: (tarefa: Tarefa, status: StatusTarefa) => void;
  onEdit: (tarefa: Tarefa) => void;
  onDelete: (id: string) => void;
  menuOpen: string | null;
  setMenuOpen: (id: string | null) => void;
  disabled?: boolean;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: tarefa.id, disabled });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 1000 : 'auto',
  };

  return (
    <div ref={setNodeRef} style={style}>
      <Card className="relative group">
        {/* Drag Handle */}
        {!disabled && (
          <button
            className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing touch-none p-1"
            {...attributes}
            {...listeners}
            aria-label="Arrastar para reordenar"
          >
            <GripVertical className="w-4 h-4 text-slate-400" />
          </button>
        )}

        <div className="absolute top-3 right-3">
          <button
            onClick={() => setMenuOpen(menuOpen === tarefa.id ? null : tarefa.id)}
            className="p-1.5 rounded-lg hover:bg-slate-100"
          >
            <MoreVertical className="w-4 h-4 text-slate-400" />
          </button>
          {menuOpen === tarefa.id && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(null)} />
              <div className="absolute right-0 top-8 bg-white shadow-lg rounded-lg border border-slate-100 py-1 z-20 min-w-[160px]">
                {tarefa.status !== 'pendente' && (
                  <button
                    onClick={() => onStatusChange(tarefa, 'pendente')}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
                  >
                    <Clock className="w-4 h-4" /> Marcar pendente
                  </button>
                )}
                {tarefa.status !== 'em_andamento' && (
                  <button
                    onClick={() => onStatusChange(tarefa, 'em_andamento')}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
                  >
                    <PlayCircle className="w-4 h-4" /> Em andamento
                  </button>
                )}
                {tarefa.status !== 'concluida' && (
                  <button
                    onClick={() => onStatusChange(tarefa, 'concluida')}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-emerald-600 hover:bg-emerald-50"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Concluir
                  </button>
                )}
                <hr className="my-1 border-slate-100" />
                <button
                  onClick={() => {
                    onEdit(tarefa);
                    setMenuOpen(null);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
                >
                  <Edit2 className="w-4 h-4" /> Editar
                </button>
                <button
                  onClick={() => onDelete(tarefa.id)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" /> Excluir
                </button>
              </div>
            </>
          )}
        </div>

        <div className={`flex items-start gap-3 pr-10 ${!disabled ? 'pl-6' : ''}`}>
          <button
            onClick={() =>
              onStatusChange(
                tarefa,
                tarefa.status === 'concluida' ? 'pendente' : 'concluida'
              )
            }
            className={`mt-1 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
              tarefa.status === 'concluida'
                ? 'bg-emerald-500 border-emerald-500'
                : 'border-slate-300 hover:border-emerald-400'
            }`}
          >
            {tarefa.status === 'concluida' && (
              <CheckCircle2 className="w-3 h-3 text-white" />
            )}
          </button>
          <div className="flex-1">
            <h3
              className={`font-medium ${
                tarefa.status === 'concluida'
                  ? 'text-slate-400 line-through'
                  : 'text-slate-800'
              }`}
            >
              {tarefa.titulo}
            </h3>
            {tarefa.descricao && (
              <p className="text-sm text-slate-500 mt-0.5">{tarefa.descricao}</p>
            )}
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              {funcionario && (
                <div className="flex items-center gap-1.5">
                  <Avatar name={funcionario.nome} size="sm" />
                  <span className="text-xs text-slate-500">{funcionario.nome}</span>
                </div>
              )}
              <Badge
                variant={
                  tarefa.prioridade === 'alta'
                    ? 'danger'
                    : tarefa.prioridade === 'media'
                    ? 'warning'
                    : 'neutral'
                }
              >
                {tarefa.prioridade}
              </Badge>
              <Badge variant="primary">{tarefa.frequencia}</Badge>
              <Badge variant="neutral">{tarefa.categoria}</Badge>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

export function Tarefas() {
  const { tarefas, funcionarios, addTarefa, updateTarefa, deleteTarefa, reorderTarefas } = useStore();
  const [activeTab, setActiveTab] = useState('todas');
  const [modalOpen, setModalOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // View mode state
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPrioridade, setFilterPrioridade] = useState('');
  const [filterCategoria, setFilterCategoria] = useState('');
  const [filterFuncionario, setFilterFuncionario] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const [formData, setFormData] = useState<Partial<Tarefa>>({
    titulo: '',
    descricao: '',
    funcionarioId: '',
    status: 'pendente',
    prioridade: 'media',
    frequencia: 'diaria',
    categoria: 'limpeza',
  });

  // Filtered tarefas with search and filters
  const tarefasFiltradas = useMemo(() => {
    return tarefas.filter((t) => {
      // Tab filter (status)
      const matchesTab = activeTab === 'todas' || t.status === activeTab;
      // Search filter
      const matchesSearch = t.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (t.descricao?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
      // Priority filter
      const matchesPrioridade = !filterPrioridade || t.prioridade === filterPrioridade;
      // Category filter
      const matchesCategoria = !filterCategoria || t.categoria === filterCategoria;
      // Funcionario filter
      const matchesFuncionario = !filterFuncionario || t.funcionarioId === filterFuncionario;

      return matchesTab && matchesSearch && matchesPrioridade && matchesCategoria && matchesFuncionario;
    });
  }, [tarefas, activeTab, searchTerm, filterPrioridade, filterCategoria, filterFuncionario]);

  const hasActiveFilters = !!(searchTerm || filterPrioridade || filterCategoria || filterFuncionario);

  // Calendar events conversion
  const calendarEvents = useMemo(() => {
    return tarefasFiltradas
      .filter((t) => t.dataVencimento)
      .map((t) => ({
        id: t.id,
        title: t.titulo,
        date: t.dataVencimento!,
        color: t.prioridade === 'alta' ? 'red' as const :
               t.prioridade === 'media' ? 'yellow' as const : 'blue' as const,
      }));
  }, [tarefasFiltradas]);

  const clearFilters = () => {
    setSearchTerm('');
    setFilterPrioridade('');
    setFilterCategoria('');
    setFilterFuncionario('');
  };

  // Drag and drop handler
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      reorderTarefas(active.id as string, over.id as string);
    }
  };

  // Check if drag is disabled (when filters are active)
  const isDragDisabled = hasActiveFilters || activeTab !== 'todas';

  const handleOpenModal = (tarefa?: Tarefa) => {
    if (tarefa) {
      setEditingId(tarefa.id);
      setFormData(tarefa);
    } else {
      setEditingId(null);
      setFormData({
        titulo: '',
        descricao: '',
        funcionarioId: '',
        status: 'pendente',
        prioridade: 'media',
        frequencia: 'diaria',
        categoria: 'limpeza',
      });
    }
    setModalOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.titulo) return;

    if (editingId) {
      updateTarefa(editingId, formData);
    } else {
      const novaTarefa: Tarefa = {
        id: Date.now().toString(),
        titulo: formData.titulo,
        descricao: formData.descricao,
        funcionarioId: formData.funcionarioId || undefined,
        status: formData.status || 'pendente',
        prioridade: formData.prioridade || 'media',
        frequencia: formData.frequencia || 'diaria',
        categoria: formData.categoria || 'limpeza',
        dataVencimento: formData.dataVencimento || undefined,
      };
      addTarefa(novaTarefa);
    }
    setModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta tarefa?')) {
      deleteTarefa(id);
    }
    setMenuOpen(null);
  };

  const handleStatusChange = (tarefa: Tarefa, novoStatus: StatusTarefa) => {
    updateTarefa(tarefa.id, {
      status: novoStatus,
      dataConclusao: novoStatus === 'concluida' ? new Date().toISOString() : undefined,
    });
    setMenuOpen(null);
  };

  const getStatusIcon = (status: StatusTarefa) => {
    switch (status) {
      case 'pendente':
        return <Clock className="w-4 h-4 text-amber-500" />;
      case 'em_andamento':
        return <PlayCircle className="w-4 h-4 text-blue-500" />;
      case 'concluida':
        return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
    }
  };

  const getStatusLabel = (status: StatusTarefa) => {
    switch (status) {
      case 'pendente':
        return 'Pendente';
      case 'em_andamento':
        return 'Em andamento';
      case 'concluida':
        return 'Concluída';
    }
  };

  return (
    <div>
      <Header title="Tarefas" />

      <div className="page-content">
        {/* Status Tabs, View Toggle and Add Button */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
          <Tabs
            tabs={statusTabs}
            activeTab={activeTab}
            onChange={setActiveTab}
            className="w-full sm:w-auto overflow-x-auto"
          />
          <div className="flex items-center gap-2">
            {/* View Toggle */}
            <div className="flex items-center bg-slate-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-md transition-colors ${
                  viewMode === 'list' ? 'bg-white shadow-sm' : 'hover:bg-slate-200'
                }`}
                aria-label="Visualização em lista"
              >
                <List className="w-4 h-4 text-slate-600" />
              </button>
              <button
                onClick={() => setViewMode('calendar')}
                className={`p-2 rounded-md transition-colors ${
                  viewMode === 'calendar' ? 'bg-white shadow-sm' : 'hover:bg-slate-200'
                }`}
                aria-label="Visualização em calendário"
              >
                <Calendar className="w-4 h-4 text-slate-600" />
              </button>
            </div>
            <Button onClick={() => handleOpenModal()} icon={<Plus className="w-4 h-4" />}>
              Nova tarefa
            </Button>
          </div>
        </div>

        {/* Search and Filters Row */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar tarefas..."
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <Button
            variant={showFilters ? 'primary' : 'secondary'}
            onClick={() => setShowFilters(!showFilters)}
            icon={<Filter className="w-4 h-4" />}
          >
            Filtros {hasActiveFilters && '(ativo)'}
          </Button>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <Card className="mb-4 p-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="label">Prioridade</label>
                <select
                  value={filterPrioridade}
                  onChange={(e) => setFilterPrioridade(e.target.value)}
                  className="input"
                >
                  <option value="">Todas</option>
                  {prioridades.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Categoria</label>
                <select
                  value={filterCategoria}
                  onChange={(e) => setFilterCategoria(e.target.value)}
                  className="input"
                >
                  <option value="">Todas</option>
                  {categorias.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Responsável</label>
                <select
                  value={filterFuncionario}
                  onChange={(e) => setFilterFuncionario(e.target.value)}
                  className="input"
                >
                  <option value="">Todos</option>
                  {funcionarios.map((f) => (
                    <option key={f.id} value={f.id}>{f.nome}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-end">
                <Button variant="ghost" onClick={clearFilters}>
                  Limpar filtros
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Results count */}
        <div className="mb-4">
          <p className="text-sm text-slate-600">
            {tarefasFiltradas.length} de {tarefas.length} tarefa{tarefas.length !== 1 ? 's' : ''}
            {hasActiveFilters ? ' (filtrado)' : ''}
          </p>
        </div>

        {/* Calendar View */}
        {viewMode === 'calendar' ? (
          <CalendarView
            events={calendarEvents}
            onEventClick={(event) => {
              const tarefa = tarefas.find((t) => t.id === event.id);
              if (tarefa) handleOpenModal(tarefa);
            }}
          />
        ) : tarefasFiltradas.length === 0 ? (
          hasActiveFilters ? (
            <EmptyState
              icon={<Search className="w-8 h-8" />}
              title="Nenhum resultado"
              description="Não encontramos tarefas com os filtros aplicados"
              action={
                <Button variant="secondary" onClick={clearFilters}>
                  Limpar filtros
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={<CheckCircle2 className="w-8 h-8" />}
              title="Nenhuma tarefa"
              description={
                activeTab === 'todas'
                  ? 'Comece criando suas primeiras tarefas'
                  : `Nenhuma tarefa ${getStatusLabel(activeTab as StatusTarefa).toLowerCase()}`
              }
              action={
                activeTab === 'todas' && (
                  <Button onClick={() => handleOpenModal()}>Criar tarefa</Button>
                )
              }
            />
          )
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={tarefasFiltradas.map((t) => t.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-3">
                {!isDragDisabled && (
                  <p className="text-xs text-slate-400 mb-2">
                    Arraste as tarefas para reordenar
                  </p>
                )}
                {tarefasFiltradas.map((tarefa) => {
                  const funcionario = funcionarios.find((f) => f.id === tarefa.funcionarioId);
                  return (
                    <SortableTarefaItem
                      key={tarefa.id}
                      tarefa={tarefa}
                      funcionario={funcionario}
                      onStatusChange={handleStatusChange}
                      onEdit={handleOpenModal}
                      onDelete={handleDelete}
                      menuOpen={menuOpen}
                      setMenuOpen={setMenuOpen}
                      disabled={isDragDisabled}
                    />
                  );
                })}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Editar Tarefa' : 'Nova Tarefa'}
        size="lg"
      >
        <div className="space-y-4">
          <Input
            label="Título"
            value={formData.titulo || ''}
            onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
            placeholder="Ex: Limpar sala de estar"
          />

          <Textarea
            label="Descrição (opcional)"
            value={formData.descricao || ''}
            onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
            placeholder="Detalhes adicionais sobre a tarefa..."
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Responsável"
              value={formData.funcionarioId || ''}
              onChange={(e) => setFormData({ ...formData, funcionarioId: e.target.value })}
              options={[
                { value: '', label: 'Sem responsável' },
                ...funcionarios.map((f) => ({ value: f.id, label: f.nome })),
              ]}
            />
            <Input
              label="Data de vencimento"
              type="date"
              value={formData.dataVencimento || ''}
              onChange={(e) => setFormData({ ...formData, dataVencimento: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <Select
              label="Prioridade"
              value={formData.prioridade || 'media'}
              onChange={(e) => setFormData({ ...formData, prioridade: e.target.value as Prioridade })}
              options={prioridades}
            />
            <Select
              label="Frequência"
              value={formData.frequencia || 'diaria'}
              onChange={(e) => setFormData({ ...formData, frequencia: e.target.value as Frequencia })}
              options={frequencias}
            />
            <Select
              label="Categoria"
              value={formData.categoria || 'limpeza'}
              onChange={(e) => setFormData({ ...formData, categoria: e.target.value as CategoriaTarefa })}
              options={categorias}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button variant="secondary" onClick={() => setModalOpen(false)} className="flex-1">
              Cancelar
            </Button>
            <Button onClick={handleSubmit} className="flex-1">
              {editingId ? 'Salvar' : 'Criar'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
