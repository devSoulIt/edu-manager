"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Button,
  Card,
  Chip,
  ModalRoot,
  ModalBackdrop,
  ModalContainer,
  ModalDialog,
  ModalHeader,
  ModalHeading,
  ModalBody,
  ModalFooter,
  Input,
  Spinner,
} from "@heroui/react";
import { ChevronLeft, ChevronRight, Plus, Trash2 } from "lucide-react";
import { useCourse } from "@/components/context/CourseContext";
import {
  createEvent,
  deleteEvent,
  getEventsByMonth,
  getUpcomingEvents,
} from "@/actions/event.actions";
import type { SerializableEvent, EventType } from "@/types";

/* ---------- Constantes ---------- */
const WEEK_DAYS = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sa", "Do"];

const MONTH_NAMES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

const TYPE_LABEL: Record<EventType, string> = {
  PARCIAL: "Parcial",
  TP: "Trab. Práctico",
  INSTITUTIONAL: "Institucional",
  OTHER: "Otro",
};

/* Colores de puntos en el grid (rojo, azul, verde, gris) */
const DOT_CLASS: Record<EventType, string> = {
  PARCIAL: "bg-red-500",
  TP: "bg-blue-500",
  INSTITUTIONAL: "bg-green-500",
  OTHER: "bg-gray-400",
};

/* Colores de Chip en el panel lateral */
const CHIP_COLOR: Record<EventType, "danger" | "success" | "default"> = {
  PARCIAL: "danger",
  TP: "default",
  INSTITUTIONAL: "success",
  OTHER: "default",
};

const CHIP_CLASS: Partial<Record<EventType, string>> = {
  TP: "bg-blue-100 text-blue-700",
};

const FIELD_CLASS =
  "w-full rounded-lg border border-default-200 bg-background text-foreground px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 transition-colors";

/* ---------- Helpers ---------- */
function getMondayOffset(year: number, month: number): number {
  const day = new Date(year, month - 1, 1).getDay(); // 0=Dom
  return day === 0 ? 6 : day - 1; // Lun=0 … Dom=6
}

function buildEventsByDay(
  events: SerializableEvent[]
): Record<number, SerializableEvent[]> {
  const map: Record<number, SerializableEvent[]> = {};
  for (const e of events) {
    const d = new Date(e.date);
    const day = d.getUTCDate();
    if (!map[day]) map[day] = [];
    map[day].push(e);
  }
  return map;
}

function formatEventDate(iso: string): string {
  const d = new Date(iso);
  return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()).toLocaleDateString(
    "es-AR",
    { weekday: "short", day: "numeric", month: "long" }
  );
}

/* ---------- Modal de creación ---------- */
interface EventForm {
  title: string;
  type: EventType;
  date: string;
  description: string;
}

function CreateEventModal({
  isOpen,
  onClose,
  onSuccess,
  courseId,
  initialDate,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  courseId: string;
  initialDate: string;
}) {
  const [form, setForm] = useState<EventForm>({
    title: "",
    type: "PARCIAL",
    date: initialDate,
    description: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setForm({ title: "", type: "PARCIAL", date: initialDate, description: "" });
      setError(null);
    }
  }, [isOpen, initialDate]);

  async function handleSubmit() {
    if (!form.title.trim() || !form.date) {
      setError("El título y la fecha son obligatorios.");
      return;
    }
    setSaving(true);
    setError(null);
    const result = await createEvent({
      title: form.title.trim(),
      type: form.type,
      date: new Date(form.date + "T12:00:00.000Z"),
      description: form.description.trim() || undefined,
      courseId,
    });
    setSaving(false);
    if (result.success) {
      onSuccess();
      onClose();
    } else {
      setError(result.error);
    }
  }

  return (
    <ModalRoot isOpen={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <ModalBackdrop isDismissable />
      <ModalContainer>
        <ModalDialog>
          <ModalHeader>
            <ModalHeading>Nuevo evento</ModalHeading>
          </ModalHeader>
          <ModalBody className="space-y-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-foreground">Título</label>
              <Input
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="Parcial integrador..."
                fullWidth
                autoFocus
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-foreground">Tipo</label>
              <select
                value={form.type}
                onChange={(e) =>
                  setForm((p) => ({ ...p, type: e.target.value as EventType }))
                }
                className={FIELD_CLASS}
              >
                <option value="PARCIAL">Parcial</option>
                <option value="TP">Trabajo Práctico</option>
                <option value="INSTITUTIONAL">Institucional</option>
                <option value="OTHER">Otro</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-foreground">Fecha</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                className={FIELD_CLASS}
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-foreground">
                Descripción{" "}
                <span className="text-default-400 font-normal">(opcional)</span>
              </label>
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Temas, aula, indicaciones..."
                rows={3}
                className={FIELD_CLASS}
              />
            </div>

            {error && <p className="text-sm text-danger">{error}</p>}
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" onPress={onClose} isDisabled={saving}>
              Cancelar
            </Button>
            <Button variant="primary" onPress={handleSubmit} isDisabled={saving}>
              {saving ? (
                <span className="flex items-center gap-2">
                  <Spinner size="sm" />
                  Guardando...
                </span>
              ) : (
                "Crear evento"
              )}
            </Button>
          </ModalFooter>
        </ModalDialog>
      </ModalContainer>
    </ModalRoot>
  );
}

/* ---------- Componente principal ---------- */
export function CalendarioClient() {
  const { selectedCourseId } = useCourse();

  const now = new Date();
  const [currentYear, setCurrentYear] = useState(now.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(now.getMonth() + 1);
  const [monthEvents, setMonthEvents] = useState<SerializableEvent[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<SerializableEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(false);
  const [modalDate, setModalDate] = useState("");

  const loadData = useCallback(async () => {
    if (!selectedCourseId) {
      setMonthEvents([]);
      setUpcomingEvents([]);
      return;
    }
    setLoading(true);
    const [monthData, upcomingData] = await Promise.all([
      getEventsByMonth(selectedCourseId, currentMonth, currentYear),
      getUpcomingEvents(selectedCourseId, 10),
    ]);
    setMonthEvents(monthData);
    setUpcomingEvents(upcomingData);
    setLoading(false);
  }, [selectedCourseId, currentMonth, currentYear]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function prevMonth() {
    if (currentMonth === 1) {
      setCurrentMonth(12);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (currentMonth === 12) {
      setCurrentMonth(1);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  }

  function handleDayClick(day: number) {
    const dateStr = `${currentYear}-${String(currentMonth).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    setModalDate(dateStr);
    setModal(true);
  }

  async function handleDeleteEvent(id: string) {
    await deleteEvent(id);
    loadData();
  }

  if (!selectedCourseId) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-default-500 text-sm">
          Seleccioná un curso para ver el calendario.
        </p>
      </div>
    );
  }

  const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
  const offset = getMondayOffset(currentYear, currentMonth);
  const cells: (number | null)[] = [
    ...Array(offset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const eventsByDay = buildEventsByDay(monthEvents);
  const todayDay =
    now.getFullYear() === currentYear && now.getMonth() + 1 === currentMonth
      ? now.getDate()
      : null;

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-foreground">Calendario</h2>
          <Button
            variant="primary"
            size="sm"
            onPress={() => {
              const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
              setModalDate(today);
              setModal(true);
            }}
          >
            <Plus size={16} className="mr-1" />
            Nuevo evento
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-4 items-start">
          {/* Calendario */}
          <Card>
            <Card.Content className="p-4">
              {/* Navegación de mes */}
              <div className="flex items-center justify-between mb-4">
                <button
                  onClick={prevMonth}
                  className="p-1.5 rounded-lg text-default-500 hover:text-foreground hover:bg-default-100 transition-colors"
                >
                  <ChevronLeft size={18} />
                </button>
                <span className="text-sm font-semibold text-foreground">
                  {MONTH_NAMES[currentMonth - 1]} {currentYear}
                </span>
                <button
                  onClick={nextMonth}
                  className="p-1.5 rounded-lg text-default-500 hover:text-foreground hover:bg-default-100 transition-colors"
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              {loading ? (
                <div className="flex justify-center py-12">
                  <Spinner />
                </div>
              ) : (
                <>
                  {/* Cabecera días */}
                  <div className="grid grid-cols-7 mb-1">
                    {WEEK_DAYS.map((d) => (
                      <div
                        key={d}
                        className="text-center text-xs font-medium text-default-400 py-1"
                      >
                        {d}
                      </div>
                    ))}
                  </div>

                  {/* Celdas */}
                  <div className="grid grid-cols-7">
                    {cells.map((day, idx) => {
                      if (!day) {
                        return <div key={`empty-${idx}`} className="aspect-square" />;
                      }
                      const dayEvents = eventsByDay[day] ?? [];
                      const isToday = day === todayDay;
                      return (
                        <button
                          key={day}
                          onClick={() => handleDayClick(day)}
                          className={`aspect-square flex flex-col items-center justify-start pt-1.5 rounded-lg transition-colors hover:bg-default-100 ${
                            isToday ? "bg-primary/10" : ""
                          }`}
                        >
                          <span
                            className={`text-sm leading-none ${
                              isToday
                                ? "font-bold text-primary"
                                : "text-foreground"
                            }`}
                          >
                            {day}
                          </span>
                          {dayEvents.length > 0 && (
                            <div className="flex gap-0.5 mt-1 flex-wrap justify-center">
                              {dayEvents.slice(0, 3).map((e) => (
                                <span
                                  key={e.id}
                                  className={`w-1.5 h-1.5 rounded-full ${DOT_CLASS[e.type]}`}
                                />
                              ))}
                              {dayEvents.length > 3 && (
                                <span className="text-[8px] text-default-400 leading-none mt-0.5">
                                  +
                                </span>
                              )}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </Card.Content>
          </Card>

          {/* Panel lateral */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-default-500 uppercase tracking-wide">
              Próximos eventos
            </h3>
            {upcomingEvents.length === 0 ? (
              <p className="text-sm text-default-400">Sin eventos próximos.</p>
            ) : (
              upcomingEvents.map((event) => (
                <Card key={event.id}>
                  <Card.Content className="px-3 py-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 space-y-1">
                        <Chip
                          color={CHIP_COLOR[event.type]}
                          variant="soft"
                          size="sm"
                          className={CHIP_CLASS[event.type] ?? ""}
                        >
                          {TYPE_LABEL[event.type]}
                        </Chip>
                        <p className="text-sm font-medium text-foreground truncate">
                          {event.title}
                        </p>
                        <p className="text-xs text-default-500">
                          {formatEventDate(event.date)}
                        </p>
                        {event.description && (
                          <p className="text-xs text-default-400 line-clamp-1">
                            {event.description}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => handleDeleteEvent(event.id)}
                        className="shrink-0 p-1 rounded text-default-400 hover:text-danger hover:bg-danger/10 transition-colors"
                        aria-label="Eliminar evento"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </Card.Content>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>

      <CreateEventModal
        isOpen={modal}
        onClose={() => setModal(false)}
        onSuccess={loadData}
        courseId={selectedCourseId}
        initialDate={modalDate}
      />
    </>
  );
}
