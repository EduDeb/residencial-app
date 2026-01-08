import { useState, useMemo } from 'react';
import { Plus, Phone, Mail, Calendar, Clock, MoreVertical, Edit2, Trash2, Search, Filter } from 'lucide-react';
import { Header } from '../../components/layout';
import {
  Card,
  Button,
  Badge,
  Avatar,
  Modal,
  Input,
  Select,
  Checkbox,
  EmptyState,
} from '../../components/ui';
import { useStore } from '../../stores/useStore';
import { Funcionario, DiaSemana } from '../../types';

const diasSemana: { value: DiaSemana; label: string }[] = [
  { value: 'segunda', label: 'Segunda' },
  { value: 'terca', label: 'Terça' },
  { value: 'quarta', label: 'Quarta' },
  { value: 'quinta', label: 'Quinta' },
  { value: 'sexta', label: 'Sexta' },
  { value: 'sabado', label: 'Sábado' },
  { value: 'domingo', label: 'Domingo' },
];

const funcoes = [
  { value: 'Empregada Doméstica', label: 'Empregada Doméstica' },
  { value: 'Cozinheira', label: 'Cozinheira' },
  { value: 'Jardineiro', label: 'Jardineiro' },
  { value: 'Motorista', label: 'Motorista' },
  { value: 'Babá', label: 'Babá' },
  { value: 'Caseiro', label: 'Caseiro' },
  { value: 'Outro', label: 'Outro' },
];

export function Funcionarios() {
  const { funcionarios, addFuncionario, updateFuncionario, deleteFuncionario, tarefas } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [filterFuncao, setFilterFuncao] = useState('');
  const [filterStatus, setFilterStatus] = useState<'todos' | 'ativo' | 'inativo'>('todos');
  const [showFilters, setShowFilters] = useState(false);

  // Filtered funcionarios
  const filteredFuncionarios = useMemo(() => {
    return funcionarios.filter((f) => {
      const matchesSearch = f.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.funcao.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFuncao = !filterFuncao || f.funcao === filterFuncao;
      const matchesStatus = filterStatus === 'todos' ||
        (filterStatus === 'ativo' && f.ativo) ||
        (filterStatus === 'inativo' && !f.ativo);
      return matchesSearch && matchesFuncao && matchesStatus;
    });
  }, [funcionarios, searchTerm, filterFuncao, filterStatus]);

  const [formData, setFormData] = useState<Partial<Funcionario>>({
    nome: '',
    funcao: '',
    telefone: '',
    email: '',
    diasTrabalho: [],
    horarioInicio: '08:00',
    horarioFim: '17:00',
    ativo: true,
  });

  const handleOpenModal = (funcionario?: Funcionario) => {
    if (funcionario) {
      setEditingId(funcionario.id);
      setFormData(funcionario);
    } else {
      setEditingId(null);
      setFormData({
        nome: '',
        funcao: '',
        telefone: '',
        email: '',
        diasTrabalho: [],
        horarioInicio: '08:00',
        horarioFim: '17:00',
        ativo: true,
      });
    }
    setModalOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.nome || !formData.funcao || !formData.telefone) return;

    if (editingId) {
      updateFuncionario(editingId, formData);
    } else {
      const novoFuncionario: Funcionario = {
        id: Date.now().toString(),
        nome: formData.nome,
        funcao: formData.funcao,
        telefone: formData.telefone,
        email: formData.email,
        diasTrabalho: formData.diasTrabalho || [],
        horarioInicio: formData.horarioInicio || '08:00',
        horarioFim: formData.horarioFim || '17:00',
        ativo: formData.ativo ?? true,
        dataAdmissao: new Date().toISOString().split('T')[0],
      };
      addFuncionario(novoFuncionario);
    }
    setModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este funcionário?')) {
      deleteFuncionario(id);
    }
    setMenuOpen(null);
  };

  const toggleDia = (dia: DiaSemana) => {
    const dias = formData.diasTrabalho || [];
    if (dias.includes(dia)) {
      setFormData({ ...formData, diasTrabalho: dias.filter((d) => d !== dia) });
    } else {
      setFormData({ ...formData, diasTrabalho: [...dias, dia] });
    }
  };

  const getTarefasCount = (funcionarioId: string) => {
    return tarefas.filter((t) => t.funcionarioId === funcionarioId && t.status !== 'concluida').length;
  };

  return (
    <div>
      <Header title="Funcionários" />

      <div className="page-content">
        {/* Search and Add Row */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por nome ou função..."
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant={showFilters ? 'primary' : 'secondary'}
              onClick={() => setShowFilters(!showFilters)}
              icon={<Filter className="w-4 h-4" />}
            >
              Filtros
            </Button>
            <Button onClick={() => handleOpenModal()} icon={<Plus className="w-4 h-4" />}>
              Adicionar
            </Button>
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <Card className="mb-4 p-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="label">Função</label>
                <select
                  value={filterFuncao}
                  onChange={(e) => setFilterFuncao(e.target.value)}
                  className="input"
                >
                  <option value="">Todas as funções</option>
                  {funcoes.map((f) => (
                    <option key={f.value} value={f.value}>{f.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Status</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as 'todos' | 'ativo' | 'inativo')}
                  className="input"
                >
                  <option value="todos">Todos</option>
                  <option value="ativo">Ativos</option>
                  <option value="inativo">Inativos</option>
                </select>
              </div>
              <div className="flex items-end">
                <Button
                  variant="ghost"
                  onClick={() => {
                    setSearchTerm('');
                    setFilterFuncao('');
                    setFilterStatus('todos');
                  }}
                >
                  Limpar filtros
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Results count */}
        <div className="flex justify-between items-center mb-4">
          <p className="text-slate-600">
            {filteredFuncionarios.length} de {funcionarios.length} funcionário{funcionarios.length !== 1 ? 's' : ''}
            {searchTerm || filterFuncao || filterStatus !== 'todos' ? ' (filtrado)' : ''}
          </p>
        </div>

        {funcionarios.length === 0 ? (
          <EmptyState
            icon={<Plus className="w-8 h-8" />}
            title="Nenhum funcionário"
            description="Comece cadastrando os funcionários da sua residência"
            action={
              <Button onClick={() => handleOpenModal()}>Cadastrar funcionário</Button>
            }
          />
        ) : filteredFuncionarios.length === 0 ? (
          <EmptyState
            icon={<Search className="w-8 h-8" />}
            title="Nenhum resultado"
            description="Não encontramos funcionários com os filtros aplicados"
            action={
              <Button variant="secondary" onClick={() => {
                setSearchTerm('');
                setFilterFuncao('');
                setFilterStatus('todos');
              }}>
                Limpar filtros
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredFuncionarios.map((funcionario) => (
              <Card key={funcionario.id} className="relative">
                <div className="absolute top-3 right-3">
                  <button
                    onClick={() => setMenuOpen(menuOpen === funcionario.id ? null : funcionario.id)}
                    className="p-1.5 rounded-lg hover:bg-slate-100"
                  >
                    <MoreVertical className="w-4 h-4 text-slate-400" />
                  </button>
                  {menuOpen === funcionario.id && (
                    <>
                      <div
                        className="fixed inset-0 z-10"
                        onClick={() => setMenuOpen(null)}
                      />
                      <div className="absolute right-0 top-8 bg-white shadow-lg rounded-lg border border-slate-100 py-1 z-20 min-w-[120px]">
                        <button
                          onClick={() => {
                            handleOpenModal(funcionario);
                            setMenuOpen(null);
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
                        >
                          <Edit2 className="w-4 h-4" /> Editar
                        </button>
                        <button
                          onClick={() => handleDelete(funcionario.id)}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" /> Excluir
                        </button>
                      </div>
                    </>
                  )}
                </div>

                <div className="flex items-start gap-3">
                  <Avatar name={funcionario.nome} size="lg" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-slate-800 truncate">{funcionario.nome}</h3>
                      <Badge variant={funcionario.ativo ? 'success' : 'neutral'}>
                        {funcionario.ativo ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-500">{funcionario.funcao}</p>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Phone className="w-4 h-4 text-slate-400" />
                    {funcionario.telefone}
                  </div>
                  {funcionario.email && (
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Mail className="w-4 h-4 text-slate-400" />
                      {funcionario.email}
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Clock className="w-4 h-4 text-slate-400" />
                    {funcionario.horarioInicio} - {funcionario.horarioFim}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <div className="flex gap-1 flex-wrap">
                      {funcionario.diasTrabalho.map((dia) => (
                        <span key={dia} className="px-1.5 py-0.5 bg-slate-100 rounded text-xs capitalize">
                          {dia.slice(0, 3)}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
                  <span className="text-sm text-slate-500">
                    {getTarefasCount(funcionario.id)} tarefa{getTarefasCount(funcionario.id) !== 1 ? 's' : ''} pendente{getTarefasCount(funcionario.id) !== 1 ? 's' : ''}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Editar Funcionário' : 'Novo Funcionário'}
        size="lg"
      >
        <div className="space-y-4">
          <Input
            label="Nome completo"
            value={formData.nome || ''}
            onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
            placeholder="Ex: Maria Silva"
          />

          <Select
            label="Função"
            value={formData.funcao || ''}
            onChange={(e) => setFormData({ ...formData, funcao: e.target.value })}
            options={funcoes}
            placeholder="Selecione a função"
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Telefone"
              value={formData.telefone || ''}
              onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
              placeholder="(11) 99999-9999"
            />
            <Input
              label="E-mail"
              type="email"
              value={formData.email || ''}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="email@exemplo.com"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Horário início"
              type="time"
              value={formData.horarioInicio || '08:00'}
              onChange={(e) => setFormData({ ...formData, horarioInicio: e.target.value })}
            />
            <Input
              label="Horário fim"
              type="time"
              value={formData.horarioFim || '17:00'}
              onChange={(e) => setFormData({ ...formData, horarioFim: e.target.value })}
            />
          </div>

          <div>
            <label className="label">Dias de trabalho</label>
            <div className="flex flex-wrap gap-2">
              {diasSemana.map((dia) => (
                <button
                  key={dia.value}
                  onClick={() => toggleDia(dia.value)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    formData.diasTrabalho?.includes(dia.value)
                      ? 'bg-blue-500 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {dia.label}
                </button>
              ))}
            </div>
          </div>

          <Checkbox
            label="Funcionário ativo"
            checked={formData.ativo ?? true}
            onChange={(e) => setFormData({ ...formData, ativo: e.target.checked })}
          />

          <div className="flex gap-3 pt-4">
            <Button variant="secondary" onClick={() => setModalOpen(false)} className="flex-1">
              Cancelar
            </Button>
            <Button onClick={handleSubmit} className="flex-1">
              {editingId ? 'Salvar' : 'Cadastrar'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
