import { useState } from 'react';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  isToday,
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  ChevronLeft,
  ChevronRight,
  UtensilsCrossed,
  ClipboardList,
  Users,
  ShoppingCart,
  Calendar as CalendarIcon,
} from 'lucide-react';
import { Header } from '../../components/layout';
import { Card, Badge, Button, Modal } from '../../components/ui';
import { useStore } from '../../stores/useStore';

const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

interface DiaInfo {
  date: Date;
  hasCardapio: boolean;
  hasTarefas: boolean;
  hasConvidados: boolean;
  hasCompras: boolean;
}

export function Calendario() {
  const { cardapios, tarefas } = useStore();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const goToToday = () => setCurrentMonth(new Date());

  const getDaysInMonth = (): DiaInfo[] => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const days: DiaInfo[] = [];
    let day = startDate;

    while (day <= endDate) {
      const dateStr = format(day, 'yyyy-MM-dd');
      const cardapio = cardapios.find((c) => c.data === dateStr);
      const tarefasDia = tarefas.filter((t) => {
        if (t.frequencia === 'diaria') return true;
        if (t.frequencia === 'semanal') {
          return day.getDay() === 1; // Segunda-feira
        }
        return false;
      });

      days.push({
        date: day,
        hasCardapio: !!cardapio,
        hasTarefas: tarefasDia.length > 0,
        hasConvidados: cardapio?.temConvidados || false,
        hasCompras: false,
      });

      day = addDays(day, 1);
    }

    return days;
  };

  const handleDayClick = (date: Date) => {
    setSelectedDate(date);
    setDetailModalOpen(true);
  };

  const days = getDaysInMonth();
  const selectedDateStr = selectedDate ? format(selectedDate, 'yyyy-MM-dd') : '';
  const selectedCardapio = cardapios.find((c) => c.data === selectedDateStr);
  const tarefasDia = tarefas.filter((t) => t.status !== 'concluida');

  return (
    <div>
      <Header title="Calendário" />

      <div className="page-content">
        {/* Data e hora atual */}
        <Card className="mb-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-indigo-200 capitalize">
                {format(new Date(), "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })}
              </p>
              <p className="text-4xl font-bold mt-1">{format(new Date(), 'HH:mm')}</p>
            </div>
            <CalendarIcon className="w-12 h-12 text-white/30" />
          </div>
        </Card>

        {/* Navegação do mês */}
        <Card className="mb-4">
          <div className="flex items-center justify-between">
            <button onClick={prevMonth} className="p-2 rounded-lg hover:bg-slate-100">
              <ChevronLeft className="w-5 h-5 text-slate-600" />
            </button>
            <div className="text-center">
              <h2 className="font-semibold text-slate-800 capitalize">
                {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
              </h2>
              <button
                onClick={goToToday}
                className="text-sm text-blue-500 hover:underline"
              >
                Ir para hoje
              </button>
            </div>
            <button onClick={nextMonth} className="p-2 rounded-lg hover:bg-slate-100">
              <ChevronRight className="w-5 h-5 text-slate-600" />
            </button>
          </div>
        </Card>

        {/* Legenda */}
        <div className="flex flex-wrap gap-3 mb-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <div className="w-2 h-2 bg-orange-500 rounded-full" />
            Cardápio
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <div className="w-2 h-2 bg-blue-500 rounded-full" />
            Tarefas
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <div className="w-2 h-2 bg-purple-500 rounded-full" />
            Convidados
          </div>
        </div>

        {/* Calendário */}
        <Card>
          {/* Cabeçalho dias da semana */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {diasSemana.map((dia) => (
              <div
                key={dia}
                className="text-center text-xs font-medium text-slate-500 py-2"
              >
                {dia}
              </div>
            ))}
          </div>

          {/* Dias do mês */}
          <div className="grid grid-cols-7 gap-1">
            {days.map((dayInfo, i) => {
              const { date, hasCardapio, hasTarefas, hasConvidados } = dayInfo;
              const isCurrentMonth = isSameMonth(date, currentMonth);
              const isCurrentDay = isToday(date);

              return (
                <button
                  key={i}
                  onClick={() => handleDayClick(date)}
                  className={`
                    relative p-2 min-h-[60px] rounded-lg text-left transition-colors
                    ${isCurrentMonth ? 'hover:bg-slate-50' : 'opacity-40'}
                    ${isCurrentDay ? 'bg-blue-50 ring-2 ring-blue-500' : ''}
                  `}
                >
                  <span
                    className={`
                      text-sm font-medium
                      ${isCurrentDay ? 'text-blue-600' : isCurrentMonth ? 'text-slate-700' : 'text-slate-400'}
                    `}
                  >
                    {format(date, 'd')}
                  </span>

                  {/* Indicadores */}
                  <div className="flex gap-0.5 mt-1 flex-wrap">
                    {hasCardapio && (
                      <div className="w-1.5 h-1.5 bg-orange-500 rounded-full" />
                    )}
                    {hasTarefas && (
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                    )}
                    {hasConvidados && (
                      <div className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Próximos eventos */}
        <Card className="mt-4">
          <h3 className="font-semibold text-slate-800 mb-3">Próximos Eventos</h3>
          <div className="space-y-2">
            {cardapios
              .filter((c) => c.temConvidados && new Date(c.data) >= new Date())
              .slice(0, 3)
              .map((cardapio) => (
                <div
                  key={cardapio.id}
                  className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg"
                >
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Users className="w-4 h-4 text-purple-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-700">
                      {cardapio.numeroConvidados} convidados
                    </p>
                    <p className="text-xs text-slate-500">
                      {format(new Date(cardapio.data), "d 'de' MMMM", { locale: ptBR })}
                      {cardapio.observacoes && ` - ${cardapio.observacoes}`}
                    </p>
                  </div>
                </div>
              ))}
            {cardapios.filter((c) => c.temConvidados && new Date(c.data) >= new Date()).length === 0 && (
              <p className="text-sm text-slate-500 text-center py-4">
                Nenhum evento programado
              </p>
            )}
          </div>
        </Card>
      </div>

      {/* Modal de detalhes do dia */}
      <Modal
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        title={selectedDate ? format(selectedDate, "d 'de' MMMM 'de' yyyy", { locale: ptBR }) : ''}
        size="lg"
      >
        {selectedDate && (
          <div className="space-y-4">
            {/* Cardápio */}
            <div>
              <h4 className="flex items-center gap-2 font-semibold text-slate-700 mb-2">
                <UtensilsCrossed className="w-4 h-4 text-orange-500" />
                Cardápio
              </h4>
              {selectedCardapio ? (
                <div className="space-y-2">
                  {selectedCardapio.cafeDaManha?.descricao && (
                    <div className="p-2 bg-slate-50 rounded-lg">
                      <p className="text-xs text-slate-500">Café da manhã</p>
                      <p className="text-sm">{selectedCardapio.cafeDaManha.descricao}</p>
                    </div>
                  )}
                  {selectedCardapio.almoco?.descricao && (
                    <div className="p-2 bg-slate-50 rounded-lg">
                      <p className="text-xs text-slate-500">Almoço</p>
                      <p className="text-sm">{selectedCardapio.almoco.descricao}</p>
                    </div>
                  )}
                  {selectedCardapio.jantar?.descricao && (
                    <div className="p-2 bg-slate-50 rounded-lg">
                      <p className="text-xs text-slate-500">Jantar</p>
                      <p className="text-sm">{selectedCardapio.jantar.descricao}</p>
                    </div>
                  )}
                  {selectedCardapio.temConvidados && (
                    <div className="p-2 bg-purple-50 rounded-lg flex items-center gap-2">
                      <Users className="w-4 h-4 text-purple-600" />
                      <span className="text-sm text-purple-700">
                        {selectedCardapio.numeroConvidados} convidados
                        {selectedCardapio.observacoes && ` - ${selectedCardapio.observacoes}`}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-slate-500">Nenhum cardápio definido</p>
              )}
            </div>

            {/* Tarefas */}
            <div>
              <h4 className="flex items-center gap-2 font-semibold text-slate-700 mb-2">
                <ClipboardList className="w-4 h-4 text-blue-500" />
                Tarefas do dia
              </h4>
              {tarefasDia.length > 0 ? (
                <div className="space-y-2">
                  {tarefasDia.slice(0, 5).map((tarefa) => (
                    <div key={tarefa.id} className="p-2 bg-slate-50 rounded-lg flex items-center justify-between">
                      <span className="text-sm">{tarefa.titulo}</span>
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
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">Nenhuma tarefa</p>
              )}
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                variant="secondary"
                onClick={() => setDetailModalOpen(false)}
                className="flex-1"
              >
                Fechar
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
