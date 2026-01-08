import { useState } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  Lightbulb,
  AlertTriangle,
  PiggyBank,
  ChefHat,
  Clock,
  TrendingDown,
  Sparkles,
  Package,
  Check,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Header } from '../../components/layout';
import { Card, Button, Badge, Tabs, EmptyState } from '../../components/ui';
import { useStore } from '../../stores/useStore';
import { Insight, TipoInsight } from '../../types';

const tipoTabs = [
  { id: 'todos', label: 'Todos' },
  { id: 'sugestao', label: 'Sugestões' },
  { id: 'alerta', label: 'Alertas' },
  { id: 'economia', label: 'Economia' },
  { id: 'reaproveitamento', label: 'Reaproveitamento' },
];

const getIcone = (icone: string) => {
  const icones: Record<string, typeof Lightbulb> = {
    Lightbulb,
    AlertTriangle,
    PiggyBank,
    ChefHat,
    Clock,
    TrendingDown,
    Sparkles,
    Package,
  };
  return icones[icone] || Lightbulb;
};

const getCores = (cor: 'blue' | 'green' | 'yellow' | 'red') => {
  const cores = {
    blue: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      icon: 'bg-blue-100 text-blue-600',
      text: 'text-blue-800',
    },
    green: {
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
      icon: 'bg-emerald-100 text-emerald-600',
      text: 'text-emerald-800',
    },
    yellow: {
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      icon: 'bg-amber-100 text-amber-600',
      text: 'text-amber-800',
    },
    red: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      icon: 'bg-red-100 text-red-600',
      text: 'text-red-800',
    },
  };
  return cores[cor];
};

export function Insights() {
  const { insights, markInsightAsRead } = useStore();
  const [activeTab, setActiveTab] = useState('todos');
  const [showOnlyUnread, setShowOnlyUnread] = useState(false);

  const insightsFiltrados = insights.filter((i) => {
    const matchTipo = activeTab === 'todos' || i.tipo === activeTab;
    const matchLido = !showOnlyUnread || !i.lido;
    return matchTipo && matchLido;
  });

  const insightsNaoLidos = insights.filter((i) => !i.lido).length;

  const handleMarkAsRead = (id: string) => {
    markInsightAsRead(id);
  };

  return (
    <div>
      <Header title="Insights" />

      <div className="page-content">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <Card className="text-center">
            <p className="text-2xl font-bold text-blue-600">{insights.filter((i) => i.tipo === 'sugestao').length}</p>
            <p className="text-xs text-slate-500">Sugestões</p>
          </Card>
          <Card className="text-center">
            <p className="text-2xl font-bold text-amber-600">{insights.filter((i) => i.tipo === 'alerta').length}</p>
            <p className="text-xs text-slate-500">Alertas</p>
          </Card>
          <Card className="text-center">
            <p className="text-2xl font-bold text-emerald-600">{insights.filter((i) => i.tipo === 'economia').length}</p>
            <p className="text-xs text-slate-500">Economia</p>
          </Card>
          <Card className="text-center">
            <p className="text-2xl font-bold text-purple-600">{insights.filter((i) => i.tipo === 'reaproveitamento').length}</p>
            <p className="text-xs text-slate-500">Reaproveitamento</p>
          </Card>
        </div>

        {/* Filtros */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
          <Tabs
            tabs={tipoTabs}
            activeTab={activeTab}
            onChange={setActiveTab}
            className="w-full sm:w-auto overflow-x-auto"
          />
          <Button
            variant={showOnlyUnread ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setShowOnlyUnread(!showOnlyUnread)}
            icon={<Filter className="w-4 h-4" />}
          >
            Não lidos ({insightsNaoLidos})
          </Button>
        </div>

        {/* Lista de Insights */}
        {insightsFiltrados.length === 0 ? (
          <EmptyState
            icon={<Lightbulb className="w-8 h-8" />}
            title="Nenhum insight encontrado"
            description={
              showOnlyUnread
                ? 'Todos os insights foram lidos'
                : 'Novos insights aparecerão aqui'
            }
          />
        ) : (
          <div className="space-y-3">
            {insightsFiltrados.map((insight) => {
              const Icone = getIcone(insight.icone);
              const cores = getCores(insight.cor);

              return (
                <Card
                  key={insight.id}
                  className={`${cores.bg} ${cores.border} border ${insight.lido ? 'opacity-70' : ''}`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg ${cores.icon} flex items-center justify-center shrink-0`}>
                      <Icone className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className={`font-semibold ${cores.text}`}>{insight.titulo}</h3>
                        {!insight.lido && (
                          <span className="w-2 h-2 bg-blue-500 rounded-full" />
                        )}
                      </div>
                      <p className="text-sm text-slate-600 mt-1">{insight.descricao}</p>
                      <div className="flex items-center gap-3 mt-3">
                        <span className="text-xs text-slate-400">
                          {format(new Date(insight.dataCriacao), "d 'de' MMM 'às' HH:mm", {
                            locale: ptBR,
                          })}
                        </span>
                        <Badge
                          variant={
                            insight.tipo === 'alerta'
                              ? 'warning'
                              : insight.tipo === 'economia'
                              ? 'success'
                              : 'primary'
                          }
                        >
                          {insight.tipo}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 shrink-0">
                      {!insight.lido && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleMarkAsRead(insight.id)}
                          icon={<Check className="w-4 h-4" />}
                        />
                      )}
                      {insight.acao && (
                        <Link to={insight.acao.link}>
                          <Button variant="secondary" size="sm" icon={<ChevronRight className="w-4 h-4" />}>
                            {insight.acao.texto}
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* Dicas de economia */}
        <Card className="mt-6 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white border-0">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
              <PiggyBank className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold">Resumo do Mês</h3>
              <p className="text-emerald-100 text-sm mt-1">
                Você economizou aproximadamente R$ 150 seguindo nossas sugestões de
                reaproveitamento de ingredientes este mês!
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
