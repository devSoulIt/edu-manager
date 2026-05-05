"use client";

import {
  Chip,
  TableRoot,
  TableContent,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  TabsRoot,
  TabListContainer,
  TabList,
  Tab,
  TabIndicator,
  TabPanel,
} from "@heroui/react";
import type {
  StudentGrade,
  StudentAttendanceRecord,
  StudentFollowUpNote,
} from "@/types";

const evalTypeLabels: Record<string, string> = {
  PARCIAL: "Parcial",
  TP: "TP",
  RECUPERATORIO: "Recuperatorio",
  OTRO: "Otro",
};

const attendanceLabels: Record<string, string> = {
  PRESENT: "Presente",
  ABSENT: "Ausente",
  LATE: "Tardanza",
};

const attendanceColors: Record<string, "success" | "danger" | "warning"> = {
  PRESENT: "success",
  ABSENT: "danger",
  LATE: "warning",
};

interface StudentProfileTabsProps {
  grades: StudentGrade[];
  attendance: StudentAttendanceRecord[];
  followUpNotes: StudentFollowUpNote[];
}

function NotasTab({ grades }: { grades: StudentGrade[] }) {
  if (grades.length === 0) {
    return (
      <p className="text-sm text-default-500 py-6 text-center">
        Sin evaluaciones registradas.
      </p>
    );
  }

  return (
    <TableRoot aria-label="Notas del alumno">
      <TableContent>
        <TableHeader>
          <TableColumn>Evaluación</TableColumn>
          <TableColumn>Tipo</TableColumn>
          <TableColumn>Fecha</TableColumn>
          <TableColumn>Nota</TableColumn>
        </TableHeader>
        <TableBody>
          {grades.map((g) => (
            <TableRow key={g.id}>
              <TableCell className="text-sm font-medium">
                {g.evaluation.name}
              </TableCell>
              <TableCell className="text-sm text-default-500">
                {evalTypeLabels[g.evaluation.type] ?? g.evaluation.type}
              </TableCell>
              <TableCell className="text-sm text-default-500">
                {new Date(g.evaluation.date).toLocaleDateString("es-AR", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </TableCell>
              <TableCell>
                {g.score !== null ? (
                  <span className="font-semibold text-sm">{g.score.toFixed(1)}</span>
                ) : (
                  <span className="text-default-400 text-sm">—</span>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </TableContent>
    </TableRoot>
  );
}

function AsistenciaTab({ attendance }: { attendance: StudentAttendanceRecord[] }) {
  if (attendance.length === 0) {
    return (
      <p className="text-sm text-default-500 py-6 text-center">
        Sin registros de asistencia.
      </p>
    );
  }

  const byMonth = attendance.reduce<
    Record<string, { total: number; present: number; label: string }>
  >((acc, r) => {
    const d = new Date(r.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString("es-AR", { month: "long", year: "numeric" });
    if (!acc[key]) acc[key] = { total: 0, present: 0, label };
    acc[key].total++;
    if (r.status === "PRESENT") acc[key].present++;
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {Object.entries(byMonth)
          .sort(([a], [b]) => b.localeCompare(a))
          .map(([key, { total, present, label }]) => {
            const pct = Math.round((present / total) * 100);
            return (
              <div
                key={key}
                className="rounded-lg border border-default-200 p-3 text-center"
              >
                <p className="text-xs text-default-500 capitalize">{label}</p>
                <p className="text-lg font-bold text-foreground mt-0.5">{pct}%</p>
                <p className="text-xs text-default-400">
                  {present}/{total} presentes
                </p>
              </div>
            );
          })}
      </div>
      <div className="space-y-1">
        {attendance.map((r) => (
          <div
            key={r.id}
            className="flex items-center justify-between py-2 px-1 border-b border-default-100 last:border-0"
          >
            <span className="text-sm text-default-600">
              {new Date(r.date).toLocaleDateString("es-AR", {
                weekday: "short",
                day: "numeric",
                month: "long",
              })}
            </span>
            <Chip
              color={attendanceColors[r.status] ?? "default"}
              variant="soft"
              size="sm"
            >
              {attendanceLabels[r.status] ?? r.status}
            </Chip>
          </div>
        ))}
      </div>
    </div>
  );
}

function SeguimientoTab({ followUpNotes }: { followUpNotes: StudentFollowUpNote[] }) {
  if (followUpNotes.length === 0) {
    return (
      <p className="text-sm text-default-500 py-6 text-center">
        Sin notas de seguimiento.
      </p>
    );
  }

  return (
    <div className="space-y-1">
      {followUpNotes.map((n) => (
        <div
          key={n.id}
          className="flex gap-3 pb-4 border-b border-default-100 last:border-0"
        >
          <div className="mt-1.5 shrink-0">
            <div className="w-2 h-2 rounded-full bg-primary" />
          </div>
          <div>
            <p className="text-xs text-default-500">
              {new Date(n.date).toLocaleDateString("es-AR", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
            <p className="text-sm text-foreground mt-0.5">{n.note}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export function StudentProfileTabs({
  grades,
  attendance,
  followUpNotes,
}: StudentProfileTabsProps) {
  return (
    <TabsRoot>
      <TabListContainer>
        <TabList>
          <Tab id="notas">Notas ({grades.length})</Tab>
          <Tab id="asistencia">Asistencia ({attendance.length})</Tab>
          <Tab id="seguimiento">Seguimiento ({followUpNotes.length})</Tab>
        </TabList>
        <TabIndicator />
      </TabListContainer>
      <TabPanel id="notas" className="pt-4">
        <NotasTab grades={grades} />
      </TabPanel>
      <TabPanel id="asistencia" className="pt-4">
        <AsistenciaTab attendance={attendance} />
      </TabPanel>
      <TabPanel id="seguimiento" className="pt-4">
        <SeguimientoTab followUpNotes={followUpNotes} />
      </TabPanel>
    </TabsRoot>
  );
}
