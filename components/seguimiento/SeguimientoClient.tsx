"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Button,
  Card,
  Chip,
  Progress,
  ModalRoot,
  ModalBackdrop,
  ModalContainer,
  ModalDialog,
  ModalHeader,
  ModalHeading,
  ModalBody,
  ModalFooter,
  Spinner,
} from "@heroui/react";
import { FileText } from "lucide-react";
import { useCourse } from "@/components/context/CourseContext";
import {
  getStudentsForSeguimiento,
  getFollowUpNotes,
  createFollowUpNote,
} from "@/actions/followup.actions";
import type { SeguimientoStudentRow, StudentFollowUpNote } from "@/types";

const FIELD_CLASS =
  "w-full rounded-lg border border-default-200 bg-background text-foreground px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 transition-colors resize-none";

function scoreColor(avg: number | null): "success" | "warning" | "danger" | "default" {
  if (avg === null) return "default";
  if (avg >= 7) return "success";
  if (avg >= 4) return "warning";
  return "danger";
}

function attendanceColor(pct: number | null): "success" | "warning" | "danger" | "default" {
  if (pct === null) return "default";
  if (pct >= 75) return "success";
  if (pct >= 60) return "warning";
  return "danger";
}

function formatNoteDate(iso: string): string {
  return new Date(iso).toLocaleDateString("es-AR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/* ---------- Modal de seguimiento ---------- */
function FollowUpModal({
  student,
  isOpen,
  onClose,
  onNoteAdded,
}: {
  student: SeguimientoStudentRow | null;
  isOpen: boolean;
  onClose: () => void;
  onNoteAdded: (studentId: string) => void;
}) {
  const [notes, setNotes] = useState<StudentFollowUpNote[]>([]);
  const [newNote, setNewNote] = useState("");
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !student) return;
    setNewNote("");
    setError(null);
    setLoadingNotes(true);
    getFollowUpNotes(student.id).then((data) => {
      setNotes(data);
      setLoadingNotes(false);
    });
  }, [isOpen, student]);

  async function handleSave() {
    if (!newNote.trim() || !student) return;
    setSaving(true);
    setError(null);
    const result = await createFollowUpNote({ note: newNote.trim(), studentId: student.id });
    setSaving(false);
    if (result.success) {
      setNewNote("");
      onNoteAdded(student.id);
      const updated = await getFollowUpNotes(student.id);
      setNotes(updated);
    } else {
      setError(result.error);
    }
  }

  if (!student) return null;

  return (
    <ModalRoot isOpen={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <ModalBackdrop isDismissable />
      <ModalContainer>
        <ModalDialog className="max-w-lg w-full">
          <ModalHeader className="flex-col items-start gap-2 pb-2">
            <ModalHeading>
              {student.lastName}, {student.firstName}
            </ModalHeading>
            <div className="flex gap-2 flex-wrap">
              <Chip color={scoreColor(student.avgScore)} variant="soft" size="sm">
                Promedio: {student.avgScore !== null ? student.avgScore : "—"}
              </Chip>
              <Chip color={attendanceColor(student.attendancePct)} variant="soft" size="sm">
                Asistencia: {student.attendancePct !== null ? `${student.attendancePct}%` : "—"}
              </Chip>
            </div>
          </ModalHeader>

          <ModalBody className="space-y-4">
            {/* Historial */}
            <div className="space-y-2">
              <p className="text-sm font-semibold text-default-600">Historial de notas</p>
              {loadingNotes ? (
                <div className="flex justify-center py-6">
                  <Spinner size="sm" />
                </div>
              ) : notes.length === 0 ? (
                <p className="text-sm text-default-400">Sin notas registradas.</p>
              ) : (
                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                  {notes.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-lg border border-default-200 bg-default-50 px-3 py-2"
                    >
                      <p className="text-xs text-default-400 mb-1">{formatNoteDate(n.date)}</p>
                      <p className="text-sm text-foreground whitespace-pre-line">{n.note}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Nueva nota */}
            <div className="space-y-1">
              <label className="text-sm font-medium text-foreground">Nueva nota</label>
              <textarea
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Observaciones, acuerdos, compromisos..."
                rows={3}
                className={FIELD_CLASS}
              />
            </div>

            {error && <p className="text-sm text-danger">{error}</p>}
          </ModalBody>

          <ModalFooter>
            <Button variant="ghost" onPress={onClose} isDisabled={saving}>
              Cerrar
            </Button>
            <Button
              variant="primary"
              onPress={handleSave}
              isDisabled={saving || !newNote.trim()}
            >
              {saving ? (
                <span className="flex items-center gap-2">
                  <Spinner size="sm" />
                  Guardando...
                </span>
              ) : (
                "Guardar nota"
              )}
            </Button>
          </ModalFooter>
        </ModalDialog>
      </ModalContainer>
    </ModalRoot>
  );
}

/* ---------- Componente principal ---------- */
export function SeguimientoClient() {
  const { selectedCourseId } = useCourse();
  const [students, setStudents] = useState<SeguimientoStudentRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<SeguimientoStudentRow | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const loadStudents = useCallback(async () => {
    if (!selectedCourseId) {
      setStudents([]);
      return;
    }
    setLoading(true);
    const data = await getStudentsForSeguimiento(selectedCourseId);
    setStudents(data);
    setLoading(false);
  }, [selectedCourseId]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  function handleOpen(student: SeguimientoStudentRow) {
    setSelected(student);
    setModalOpen(true);
  }

  function handleNoteAdded(studentId: string) {
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, noteCount: s.noteCount + 1 } : s))
    );
  }

  if (!selectedCourseId) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-default-500 text-sm">
          Seleccioná un curso para ver el seguimiento.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-foreground">Seguimiento</h2>

        {loading ? (
          <div className="flex justify-center py-12">
            <Spinner />
          </div>
        ) : students.length === 0 ? (
          <p className="text-sm text-default-400">No hay alumnos en este curso.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {students.map((student) => (
              <Card key={student.id}>
                <Card.Content className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-foreground leading-tight">
                      {student.lastName}, {student.firstName}
                    </p>
                    <Chip color={scoreColor(student.avgScore)} variant="soft" size="sm">
                      {student.avgScore !== null ? student.avgScore : "—"}
                    </Chip>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-default-500">
                      <span>Asistencia</span>
                      <span>
                        {student.attendancePct !== null
                          ? `${student.attendancePct}%`
                          : "Sin datos"}
                      </span>
                    </div>
                    <Progress
                      value={student.attendancePct ?? 0}
                      color={attendanceColor(student.attendancePct)}
                      size="sm"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-default-400">
                      {student.noteCount === 0
                        ? "Sin notas"
                        : `${student.noteCount} nota${student.noteCount !== 1 ? "s" : ""}`}
                    </span>
                    <Button variant="ghost" size="sm" onPress={() => handleOpen(student)}>
                      <FileText size={14} className="mr-1" />
                      Ver / Agregar
                    </Button>
                  </div>
                </Card.Content>
              </Card>
            ))}
          </div>
        )}
      </div>

      <FollowUpModal
        student={selected}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onNoteAdded={handleNoteAdded}
      />
    </>
  );
}
