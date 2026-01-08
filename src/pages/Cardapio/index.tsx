import { useState } from 'react';
import { format, addDays, startOfWeek, isSameDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  ChevronLeft,
  ChevronRight,
  Users,
  Edit2,
  Coffee,
  Apple,
  UtensilsCrossed,
  Cookie,
  Moon,
} from 'lucide-react';
import { Header } from '../../components/layout';
import { Card, Button, Modal, Input, Textarea, Checkbox } from '../../components/ui';
import { useStore } from '../../stores/useStore';
import { Cardapio, Refeicao } from '../../types';

const refeicoes = [
  { key: 'cafeDaManha', label: 'Café da manhã', icon: Coffee, color: 'bg-amber-100 text-amber-600' },
  { key: 'lancheManha', label: 'Lanche da manhã', icon: Apple, color: 'bg-green-100 text-green-600' },
  { key: 'almoco', label: 'Almoço', icon: UtensilsCrossed, color: 'bg-orange-100 text-orange-600' },
  { key: 'lancheTarde', label: 'Lanche da tarde', icon: Cookie, color: 'bg-pink-100 text-pink-600' },
  { key: 'jantar', label: 'Jantar', icon: Moon, color: 'bg-indigo-100 text-indigo-600' },
];

export function CardapioPage() {
  const { cardapios, updateCardapio } = useStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Cardapio | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Cardapio>>({});

  const startOfCurrentWeek = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(startOfCurrentWeek, i));

  const goToPreviousWeek = () => setCurrentDate(addDays(currentDate, -7));
  const goToNextWeek = () => setCurrentDate(addDays(currentDate, 7));
  const goToToday = () => setCurrentDate(new Date());

  const getCardapioForDate = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return cardapios.find((c) => c.data === dateStr);
  };

  const handleOpenModal = (cardapio: Cardapio) => {
    setSelectedDay(cardapio);
    setFormData({
      cafeDaManha: cardapio.cafeDaManha || { descricao: '' },
      lancheManha: cardapio.lancheManha || { descricao: '' },
      almoco: cardapio.almoco || { descricao: '' },
      lancheTarde: cardapio.lancheTarde || { descricao: '' },
      jantar: cardapio.jantar || { descricao: '' },
      temConvidados: cardapio.temConvidados,
      numeroConvidados: cardapio.numeroConvidados,
      observacoes: cardapio.observacoes,
    });
    setModalOpen(true);
  };

  const handleSubmit = () => {
    if (!selectedDay) return;
    updateCardapio(selectedDay.id, formData);
    setModalOpen(false);
  };

  const updateRefeicao = (key: string, value: string) => {
    setFormData({
      ...formData,
      [key]: { descricao: value } as Refeicao,
    });
  };

  return (
    <div>
      <Header title="Cardápio" />

      <div className="page-content">
        {/* Navegação da semana */}
        <Card className="mb-4">
          <div className="flex items-center justify-between">
            <button onClick={goToPreviousWeek} className="p-2 rounded-lg hover:bg-slate-100">
              <ChevronLeft className="w-5 h-5 text-slate-600" />
            </button>
            <div className="text-center">
              <p className="font-semibold text-slate-800">
                {format(weekDays[0], "d 'de' MMM", { locale: ptBR })} -{' '}
                {format(weekDays[6], "d 'de' MMM", { locale: ptBR })}
              </p>
              <button
                onClick={goToToday}
                className="text-sm text-blue-500 hover:underline"
              >
                Ir para hoje
              </button>
            </div>
            <button onClick={goToNextWeek} className="p-2 rounded-lg hover:bg-slate-100">
              <ChevronRight className="w-5 h-5 text-slate-600" />
            </button>
          </div>
        </Card>

        {/* Grade da semana */}
        <div className="space-y-3">
          {weekDays.map((day) => {
            const cardapio = getCardapioForDate(day);
            const isToday = isSameDay(day, new Date());

            return (
              <Card
                key={day.toISOString()}
                className={`${isToday ? 'ring-2 ring-blue-500' : ''}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-lg flex flex-col items-center justify-center ${
                        isToday ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <span className="text-xs font-medium uppercase">
                        {format(day, 'EEE', { locale: ptBR })}
                      </span>
                      <span className="text-lg font-bold">{format(day, 'd')}</span>
                    </div>
                    <div>
                      <p className="font-medium text-slate-800 capitalize">
                        {format(day, 'EEEE', { locale: ptBR })}
                      </p>
                      {cardapio?.temConvidados && (
                        <div className="flex items-center gap-1 text-amber-600 text-sm">
                          <Users className="w-4 h-4" />
                          {cardapio.numeroConvidados} convidados
                        </div>
                      )}
                    </div>
                  </div>
                  {cardapio && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenModal(cardapio)}
                      icon={<Edit2 className="w-4 h-4" />}
                    >
                      Editar
                    </Button>
                  )}
                </div>

                {cardapio ? (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {refeicoes.map((refeicao) => {
                      const ref = cardapio[refeicao.key as keyof Cardapio] as Refeicao | undefined;
                      return (
                        <div
                          key={refeicao.key}
                          className="p-2 bg-slate-50 rounded-lg"
                        >
                          <div className={`w-6 h-6 rounded ${refeicao.color} flex items-center justify-center mb-1`}>
                            <refeicao.icon className="w-3.5 h-3.5" />
                          </div>
                          <p className="text-[10px] text-slate-500 uppercase font-medium">
                            {refeicao.label}
                          </p>
                          <p className="text-xs text-slate-700 mt-0.5 line-clamp-2">
                            {ref?.descricao || '-'}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 text-center py-4">
                    Cardápio não definido
                  </p>
                )}

                {cardapio?.observacoes && (
                  <p className="mt-2 text-sm text-slate-500 italic">
                    {cardapio.observacoes}
                  </p>
                )}
              </Card>
            );
          })}
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Cardápio - ${selectedDay ? format(new Date(selectedDay.data), "d 'de' MMMM", { locale: ptBR }) : ''}`}
        size="lg"
      >
        <div className="space-y-4">
          {refeicoes.map((refeicao) => (
            <Input
              key={refeicao.key}
              label={refeicao.label}
              value={(formData[refeicao.key as keyof Cardapio] as Refeicao)?.descricao || ''}
              onChange={(e) => updateRefeicao(refeicao.key, e.target.value)}
              placeholder={`Ex: ${
                refeicao.key === 'cafeDaManha'
                  ? 'Pão, café e frutas'
                  : refeicao.key === 'almoco'
                  ? 'Arroz, feijão e frango'
                  : 'Descreva a refeição'
              }`}
            />
          ))}

          <div className="border-t border-slate-100 pt-4">
            <Checkbox
              label="Teremos convidados neste dia"
              checked={formData.temConvidados || false}
              onChange={(e) =>
                setFormData({ ...formData, temConvidados: e.target.checked })
              }
            />
            {formData.temConvidados && (
              <Input
                label="Número de convidados"
                type="number"
                value={formData.numeroConvidados || ''}
                onChange={(e) =>
                  setFormData({ ...formData, numeroConvidados: parseInt(e.target.value) })
                }
                className="mt-3"
              />
            )}
          </div>

          <Textarea
            label="Observações"
            value={formData.observacoes || ''}
            onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
            placeholder="Informações adicionais sobre o dia..."
          />

          <div className="flex gap-3 pt-4">
            <Button variant="secondary" onClick={() => setModalOpen(false)} className="flex-1">
              Cancelar
            </Button>
            <Button onClick={handleSubmit} className="flex-1">
              Salvar
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
