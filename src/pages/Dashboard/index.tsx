import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  Users,
  UtensilsCrossed,
  TrendingUp,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Header } from '../../components/layout';
import { Card, CardHeader, CardTitle, CardContent, Badge, Skeleton, SkeletonStats, SkeletonList } from '../../components/ui';
import { useStore } from '../../stores/useStore';

export function Dashboard() {
  const { tarefas, funcionarios, cardapios, insights, isLoading } = useStore();

  const hoje = new Date();
  const dataFormatada = format(hoje, "EEEE, d 'de' MMMM", { locale: ptBR });
  const horaFormatada = format(hoje, 'HH:mm');

  const tarefasPendentes = tarefas.filter((t) => t.status === 'pendente').length;
  const tarefasAndamento = tarefas.filter((t) => t.status === 'em_andamento').length;
  const tarefasConcluidas = tarefas.filter((t) => t.status === 'concluida').length;

  const funcionariosAtivos = funcionarios.filter((f) => f.ativo).length;

  const cardapioHoje = cardapios.find(
    (c) => c.data === format(hoje, 'yyyy-MM-dd')
  );

  const alertasAtivos = insights.filter((i) => !i.lido && (i.tipo === 'alerta' || i.cor === 'red' || i.cor === 'yellow'));

  return (
    <div>
      <Header title="Dashboard" />

      <div className="page-content space-y-4">
        {/* Data e Hora */}
        <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 capitalize">{dataFormatada}</p>
              <p className="text-3xl font-bold mt-1">{horaFormatada}</p>
            </div>
            <div className="text-right">
              <p className="text-blue-100 text-sm">Bem-vindo!</p>
              <p className="font-medium">Sua casa em dia</p>
            </div>
          </div>
        </Card>

        {/* Stats rápidos */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {isLoading ? (
            <>
              <SkeletonStats />
              <SkeletonStats />
              <SkeletonStats />
              <SkeletonStats />
            </>
          ) : (
            <>
              <Link to="/tarefas" aria-label={`${tarefasPendentes} tarefas pendentes`}>
                <Card className="text-center hover:shadow-md transition-shadow">
                  <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Clock className="w-5 h-5 text-amber-600" aria-hidden="true" />
                  </div>
                  <p className="text-2xl font-bold text-slate-800">{tarefasPendentes}</p>
                  <p className="text-xs text-slate-500">Pendentes</p>
                </Card>
              </Link>
              <Link to="/tarefas" aria-label={`${tarefasAndamento} tarefas em andamento`}>
                <Card className="text-center hover:shadow-md transition-shadow">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <TrendingUp className="w-5 h-5 text-blue-600" aria-hidden="true" />
                  </div>
                  <p className="text-2xl font-bold text-slate-800">{tarefasAndamento}</p>
                  <p className="text-xs text-slate-500">Em andamento</p>
                </Card>
              </Link>
              <Link to="/tarefas" aria-label={`${tarefasConcluidas} tarefas concluídas`}>
                <Card className="text-center hover:shadow-md transition-shadow">
                  <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" aria-hidden="true" />
                  </div>
                  <p className="text-2xl font-bold text-slate-800">{tarefasConcluidas}</p>
                  <p className="text-xs text-slate-500">Concluídas</p>
                </Card>
              </Link>
              <Link to="/equipe" aria-label={`${funcionariosAtivos} funcionários ativos`}>
                <Card className="text-center hover:shadow-md transition-shadow">
                  <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Users className="w-5 h-5 text-purple-600" aria-hidden="true" />
                  </div>
                  <p className="text-2xl font-bold text-slate-800">{funcionariosAtivos}</p>
                  <p className="text-xs text-slate-500">Equipe</p>
                </Card>
              </Link>
            </>
          )}
        </div>

        {/* Alertas (integrados) */}
        {alertasAtivos.length > 0 && (
          <Card className="bg-amber-50 border-amber-200">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-amber-800">{alertasAtivos[0].titulo}</p>
                <p className="text-sm text-amber-700 mt-0.5">{alertasAtivos[0].descricao}</p>
                {alertasAtivos.length > 1 && (
                  <p className="text-xs text-amber-600 mt-2">+{alertasAtivos.length - 1} outros alertas</p>
                )}
              </div>
            </div>
          </Card>
        )}

        {/* Cardápio do dia */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UtensilsCrossed className="w-5 h-5 text-blue-500" />
              Cardápio de Hoje
            </CardTitle>
            <Link to="/alimentacao" className="text-blue-500 text-sm flex items-center gap-1">
              Ver tudo <ChevronRight className="w-4 h-4" />
            </Link>
          </CardHeader>
          <CardContent>
            {cardapioHoje ? (
              <div className="space-y-3">
                {cardapioHoje.temConvidados && (
                  <div className="bg-purple-50 text-purple-700 px-3 py-2 rounded-lg text-sm flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    {cardapioHoje.numeroConvidados} convidados hoje
                  </div>
                )}
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 bg-slate-50 rounded-lg text-center">
                    <div className="w-6 h-6 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-1">
                      <span className="text-amber-600 text-xs">AM</span>
                    </div>
                    <p className="text-xs text-slate-500">Café</p>
                    <p className="text-sm font-medium truncate">{cardapioHoje.cafeDaManha?.descricao || '-'}</p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg text-center">
                    <div className="w-6 h-6 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-1">
                      <span className="text-orange-600 text-xs">12h</span>
                    </div>
                    <p className="text-xs text-slate-500">Almoço</p>
                    <p className="text-sm font-medium truncate">{cardapioHoje.almoco?.descricao || '-'}</p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg text-center">
                    <div className="w-6 h-6 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-1">
                      <span className="text-indigo-600 text-xs">PM</span>
                    </div>
                    <p className="text-xs text-slate-500">Jantar</p>
                    <p className="text-sm font-medium truncate">{cardapioHoje.jantar?.descricao || '-'}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-slate-500 text-sm mb-2">Nenhum cardápio definido</p>
                <Link to="/alimentacao" className="text-blue-500 text-sm font-medium">
                  Planejar agora
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tarefas pendentes */}
        <Card>
          <CardHeader>
            <CardTitle>Tarefas Pendentes</CardTitle>
            <Link to="/tarefas" className="text-blue-500 text-sm flex items-center gap-1" aria-label="Ver todas as tarefas">
              Ver todas <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-2">
            {isLoading ? (
              <SkeletonList count={4} />
            ) : tarefas.filter((t) => t.status !== 'concluida').length === 0 ? (
              <div className="text-center py-4">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" aria-hidden="true" />
                <p className="text-slate-500 text-sm">Todas as tarefas concluídas!</p>
              </div>
            ) : (
              tarefas
                .filter((t) => t.status !== 'concluida')
                .slice(0, 4)
                .map((tarefa) => {
                  const funcionario = funcionarios.find((f) => f.id === tarefa.funcionarioId);
                  return (
                    <div
                      key={tarefa.id}
                      className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-2 h-2 rounded-full ${
                            tarefa.status === 'em_andamento' ? 'bg-blue-500' : 'bg-amber-500'
                          }`}
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-sm font-medium">{tarefa.titulo}</p>
                          {funcionario && (
                            <p className="text-xs text-slate-500">{funcionario.nome}</p>
                          )}
                        </div>
                      </div>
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
                    </div>
                  );
                })
            )}
          </CardContent>
        </Card>

        {/* Dica IA */}
        <Card className="bg-gradient-to-r from-violet-500 to-purple-600 text-white border-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="font-medium">Dica da IA</p>
              <p className="text-violet-100 text-sm">
                Importe receitas de qualquer site automaticamente usando nossa IA!
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
