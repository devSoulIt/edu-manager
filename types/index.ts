// Tipo serializable para pasar de Server Component a Client Component
export interface SerializableUser {
  id: string;
  name: string;
  email: string;
  plan: string;
}

// Tipo de curso serializable para props
export interface SerializableCourse {
  id: string;
  name: string;
  year: number;
  division: string;
  subject: string;
}

export type Role = "ADMIN" | "TEACHER";
export type Plan = "FREE" | "PRO" | "SCHOOL";
export type EvalType = "PARCIAL" | "TP" | "RECUPERATORIO" | "OTRO";
export type AttendanceStatus = "PRESENT" | "ABSENT" | "LATE";
export type EventType = "PARCIAL" | "TP" | "INSTITUTIONAL" | "OTHER";

// Respuesta genérica de Server Actions
export type ActionResponse<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

// Formulario de creación de curso
export interface CourseFormData {
  name: string;
  year: number;
  division: string;
  subject: string;
}

// Formulario de alumno
export interface StudentFormData {
  firstName: string;
  lastName: string;
  dni?: string;
  courseId: string;
}

// Formulario de evaluación
export interface EvaluationFormData {
  name: string;
  type: EvalType;
  date: Date;
  maxScore: number;
  courseId: string;
}

// Formulario de nota
export interface GradeFormData {
  score?: number;
  notes?: string;
  studentId: string;
  evaluationId: string;
}

// Formulario de asistencia
export interface AttendanceFormData {
  date: Date;
  status: AttendanceStatus;
  studentId: string;
  courseId: string;
}

// Formulario de evento
export interface EventFormData {
  title: string;
  date: Date;
  type: EventType;
  description?: string;
  courseId: string;
}

// Formulario de nota de seguimiento
export interface FollowUpNoteFormData {
  note: string;
  studentId: string;
}

// Alumno serializable (para pasar de Server Component a Client Component)
export interface SerializableStudent {
  id: string;
  firstName: string;
  lastName: string;
  dni: string | null;
  courseId: string;
  avgScore: number | null;
  attendancePct: number | null;
}

// Formulario de actualización de alumno (sin courseId)
export interface UpdateStudentFormData {
  firstName: string;
  lastName: string;
  dni?: string;
}

// Fila parseada de CSV para importación
export interface CSVStudentRow {
  lastName: string;
  firstName: string;
  dni?: string;
}

// Nota con evaluación (para perfil del alumno)
export interface StudentGrade {
  id: string;
  score: number | null;
  notes: string | null;
  evaluation: {
    id: string;
    name: string;
    type: string;
    date: string;
    maxScore: number;
  };
}

// Registro de asistencia serializable
export interface StudentAttendanceRecord {
  id: string;
  date: string;
  status: AttendanceStatus;
}

// Nota de seguimiento serializable
export interface StudentFollowUpNote {
  id: string;
  note: string;
  date: string;
  authorId: string;
}

// Detalle completo del alumno (perfil)
export interface StudentDetail extends SerializableStudent {
  grades: StudentGrade[];
  attendance: StudentAttendanceRecord[];
  followUpNotes: StudentFollowUpNote[];
}

// Registro diario de asistencia (para actions)
export interface AttendanceDayRecord {
  studentId: string;
  status: AttendanceStatus;
}

// Fila de resumen mensual por alumno
export interface MonthlyAttendanceRow {
  studentId: string;
  firstName: string;
  lastName: string;
  days: Record<number, AttendanceStatus>;
  presentDays: number;
  totalDays: number;
  attendancePct: number | null;
}

// Datos completos del resumen mensual
export interface MonthlyAttendanceData {
  rows: MonthlyAttendanceRow[];
  daysInMonth: number;
}

// Evento serializable
export interface SerializableEvent {
  id: string;
  title: string;
  date: string;
  type: EventType;
  description: string | null;
  courseId: string;
}

// Evaluación serializable
export interface SerializableEvaluation {
  id: string;
  name: string;
  type: EvalType;
  date: string;
  maxScore: number;
  courseId: string;
}

// Celda de la grilla de notas
export interface GradeCell {
  gradeId?: string;
  score: number | null;
}

// Fila de alumno en la grilla de notas
export interface GradeRowStudent {
  id: string;
  firstName: string;
  lastName: string;
  grades: Record<string, GradeCell>;
  avgScore: number | null;
}

// Estructura completa de la grilla de notas
export interface GradesGridData {
  evaluations: SerializableEvaluation[];
  rows: GradeRowStudent[];
}

// Fila de alumno en vista de seguimiento
export interface SeguimientoStudentRow {
  id: string;
  firstName: string;
  lastName: string;
  avgScore: number | null;
  attendancePct: number | null;
  noteCount: number;
}
