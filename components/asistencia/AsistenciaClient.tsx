"use client";

import { useState, useEffect, useCallback } from "react";
import { today, getLocalTimeZone } from "@internationalized/date";
import type { CalendarDate } from "@internationalized/date";
import {
  Alert,
  ButtonGroup,
  Button,
  Calendar,
  Card,
  Chip,
  DateField,
  DatePicker,
  Spinner,
  TabsRoot,
  TabListContainer,
  TabList,
  Tab,
  TabIndicator,
  TabPanel,
  Tooltip,
} from "@heroui/react";
import { useCourse } from "@/components/context/CourseContext";
import { getStudentsByCourse } from "@/actions/student.actions";
import {
  upsertAttendance,
  getAttendanceByDate,
  getMonthlyAttendance,
} from "@/actions/attendance.actions";
import type {
  SerializableStudent,
  AttendanceStatus,
  MonthlyAttendanceData,
} from "@/types";

const THRESHOLD = 75;

const STATUS_LABEL: Record<AttendanceStatus, string> = {
  PRESENT: "P",
  ABSENT: "A",
  LATE: "T",
};

const STATUS_SELECTED_CLASS: Record<AttendanceStatus, string> = {
  PRESENT: "bg-success text-success-foreground",
  ABSENT: "bg-danger text-danger-foreground",
  LATE: "bg-warning text-warning-foreground",
};

const STATUS_CELL_CLASS: Record<AttendanceStatus, string> = {
  PRESENT: "bg-success/20 text-success",
  ABSENT: "bg-danger/20 text-danger",
  LATE: "bg-warning/20 text-warning",
};

function calendarDateToISO(d: CalendarDate): string {
  return `${d.year}-${String(d.month).padStart(2, "0")}-${String(d.day).padStart(2, "0")}`;
}

/* ---------- DatePicker compuesto ---------- */
function AttendanceDatePicker({
  value,
  onChange,
}: {
  value: CalendarDate;
  onChange: (d: CalendarDate) => void;
}) {
  return (
    <DatePicker.Root
      value={value}
      onChange={(d) => {
        if (d) onChange(d as CalendarDate);
      }}
    >
      <DateField.Group>
        <DateField.Input>
          {(segment) => <DateField.Segment segment={segment} />}
        </DateField.Input>
        <DatePicker.Trigger>
          <DatePicker.TriggerIndicator />
        </DatePicker.Trigger>
      </DateField.Group>
      <DatePicker.Popover>
        <Calendar.Root>
          <Calendar.Header>
            <Calendar.NavButton slot="previous" />
            <Calendar.Heading />
            <Calendar.NavButton slot="next" />
          </Calendar.Header>
          <Calendar.Grid>
            <Calendar.GridHeader>
              {(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}
            </Calendar.GridHeader>
            <Calendar.GridBody>
              {(date) => (
                <Calendar.Cell date={date}>
                  <Calendar.CellIndicator />
                </Calendar.Cell>
              )}
            </Calendar.GridBody>
          </Calendar.Grid>
        </Calendar.Root>
      </DatePicker.Popover>
    </DatePicker.Root>
  );
}

/* ---------- Vista diaria ---------- */
function DailyView({
  students,
  attendance,
  saving,
  onStatusChange,
  onSave,
  saveStatus,
}: {
  students: SerializableStudent[];
  attendance: Record<string, AttendanceStatus>;
  saving: boolean;
  onStatusChange: (studentId: string, status: AttendanceStatus) => void;
  onSave: () => void;
  saveStatus: "idle" | "saved" | "error";
}) {
  if (students.length === 0) {
    return (
      <p className="text-sm text-default-500 py-8 text-center">
        No hay alumnos en este curso.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <Card.Content className="p-0">
          {students.map((student) => {
            const currentStatus = attendance[student.id];
            return (
              <div
                key={student.id}
                className="flex items-center justify-between px-4 py-3 border-b border-default-100 last:border-0"
              >
                <span className="text-sm font-medium text-foreground">
                  {student.lastName}, {student.firstName}
                </span>
                <ButtonGroup.Root size="sm">
                  <Button
                    variant="ghost"
                    className={
                      currentStatus === "PRESENT"
                        ? STATUS_SELECTED_CLASS.PRESENT
                        : ""
                    }
                    onPress={() => onStatusChange(student.id, "PRESENT")}
                  >
                    P
                  </Button>
                  <ButtonGroup.Separator />
                  <Button
                    variant="ghost"
                    className={
                      currentStatus === "ABSENT"
                        ? STATUS_SELECTED_CLASS.ABSENT
                        : ""
                    }
                    onPress={() => onStatusChange(student.id, "ABSENT")}
                  >
                    A
                  </Button>
                  <ButtonGroup.Separator />
                  <Button
                    variant="ghost"
                    className={
                      currentStatus === "LATE"
                        ? STATUS_SELECTED_CLASS.LATE
                        : ""
                    }
                    onPress={() => onStatusChange(student.id, "LATE")}
                  >
                    T
                  </Button>
                </ButtonGroup.Root>
              </div>
            );
          })}
        </Card.Content>
      </Card>

      <div className="flex items-center gap-3">
        <Button variant="primary" onPress={onSave} isDisabled={saving}>
          {saving ? (
            <span className="flex items-center gap-2">
              <Spinner size="sm" />
              Guardando...
            </span>
          ) : (
            "Guardar asistencia del día"
          )}
        </Button>
        {saveStatus === "saved" && (
          <span className="text-sm text-success">¡Guardado correctamente!</span>
        )}
        {saveStatus === "error" && (
          <span className="text-sm text-danger">Error al guardar</span>
        )}
      </div>
    </div>
  );
}

/* ---------- Vista mensual ---------- */
function MonthlyView({
  data,
  month,
  year,
}: {
  data: MonthlyAttendanceData | null;
  month: number;
  year: number;
}) {
  if (!data || data.rows.length === 0) {
    return (
      <p className="text-sm text-default-500 py-8 text-center">
        No hay datos de asistencia para este mes.
      </p>
    );
  }

  const activeDays = Array.from({ length: data.daysInMonth }, (_, i) => i + 1).filter(
    (day) => data.rows.some((r) => r.days[day] !== undefined)
  );

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs border-collapse">
        <thead>
          <tr>
            <th className="text-left py-2 px-3 text-default-500 font-medium min-w-[150px] sticky left-0 bg-background">
              Alumno
            </th>
            {activeDays.map((day) => (
              <th
                key={day}
                className="py-2 px-1 text-default-500 font-medium text-center w-8"
              >
                {day}
              </th>
            ))}
            <th className="py-2 px-3 text-default-500 font-medium text-center min-w-[70px]">
              Asist.
            </th>
          </tr>
        </thead>
        <tbody>
          {data.rows.map((row) => (
            <tr key={row.studentId} className="border-t border-default-100">
              <td className="py-2 px-3 text-sm text-foreground font-medium sticky left-0 bg-background">
                {row.lastName}, {row.firstName}
              </td>
              {activeDays.map((day) => {
                const status = row.days[day];
                if (!status) {
                  return <td key={day} className="py-1 px-1 text-center" />;
                }
                const tooltipDate = new Date(year, month - 1, day).toLocaleDateString(
                  "es-AR",
                  { day: "numeric", month: "long", year: "numeric" }
                );
                return (
                  <td key={day} className="py-1 px-1 text-center">
                    <Tooltip.Root>
                      <Tooltip.Trigger>
                        <span
                          className={`inline-flex items-center justify-center w-6 h-6 rounded text-xs font-medium ${STATUS_CELL_CLASS[status]}`}
                        >
                          {STATUS_LABEL[status]}
                        </span>
                      </Tooltip.Trigger>
                      <Tooltip.Content>{tooltipDate}</Tooltip.Content>
                    </Tooltip.Root>
                  </td>
                );
              })}
              <td className="py-2 px-3 text-center">
                {row.attendancePct !== null ? (
                  <Chip
                    color={row.attendancePct < THRESHOLD ? "danger" : "success"}
                    variant="soft"
                    size="sm"
                  >
                    {row.attendancePct}%
                  </Chip>
                ) : (
                  <span className="text-default-400 text-xs">—</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Componente principal ---------- */
export function AsistenciaClient() {
  const { selectedCourseId } = useCourse();

  const [selectedDate, setSelectedDate] = useState<CalendarDate>(() =>
    today(getLocalTimeZone())
  );
  const [students, setStudents] = useState<SerializableStudent[]>([]);
  const [dailyAttendance, setDailyAttendance] = useState<
    Record<string, AttendanceStatus>
  >({});
  const [monthlyData, setMonthlyData] = useState<MonthlyAttendanceData | null>(null);
  const [loadingDaily, setLoadingDaily] = useState(false);
  const [loadingMonthly, setLoadingMonthly] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved" | "error">("idle");

  const dateStr = calendarDateToISO(selectedDate);

  const loadDailyData = useCallback(async () => {
    if (!selectedCourseId) {
      setStudents([]);
      setDailyAttendance({});
      return;
    }
    setLoadingDaily(true);
    const [studentsData, dailyResult] = await Promise.all([
      getStudentsByCourse(selectedCourseId),
      getAttendanceByDate(selectedCourseId, dateStr),
    ]);
    setStudents(studentsData);
    if (dailyResult.success) {
      const map: Record<string, AttendanceStatus> = {};
      for (const r of dailyResult.data) map[r.studentId] = r.status;
      setDailyAttendance(map);
    }
    setLoadingDaily(false);
  }, [selectedCourseId, dateStr]);

  const loadMonthlyData = useCallback(async () => {
    if (!selectedCourseId) {
      setMonthlyData(null);
      return;
    }
    setLoadingMonthly(true);
    const result = await getMonthlyAttendance(
      selectedCourseId,
      selectedDate.month,
      selectedDate.year
    );
    if (result.success) setMonthlyData(result.data);
    setLoadingMonthly(false);
  }, [selectedCourseId, selectedDate.month, selectedDate.year]);

  useEffect(() => {
    loadDailyData();
  }, [loadDailyData]);

  useEffect(() => {
    loadMonthlyData();
  }, [loadMonthlyData]);

  function handleStatusChange(studentId: string, status: AttendanceStatus) {
    setDailyAttendance((prev) => ({ ...prev, [studentId]: status }));
    setSaveStatus("idle");
  }

  async function handleSave() {
    if (!selectedCourseId) return;
    setSaving(true);
    setSaveStatus("idle");
    const records = Object.entries(dailyAttendance).map(([studentId, status]) => ({
      studentId,
      status,
    }));
    const result = await upsertAttendance(selectedCourseId, dateStr, records);
    setSaving(false);
    if (result.success) {
      setSaveStatus("saved");
      await loadMonthlyData();
    } else {
      setSaveStatus("error");
    }
  }

  const lowAttendanceStudents =
    monthlyData?.rows.filter(
      (r) => r.attendancePct !== null && r.attendancePct < THRESHOLD
    ) ?? [];

  if (!selectedCourseId) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-default-500 text-sm">
          Seleccioná un curso para ver la asistencia.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Asistencia</h2>
      </div>

      {lowAttendanceStudents.length > 0 && (
        <Alert.Root status="warning">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Alumnos con baja asistencia este mes</Alert.Title>
            <Alert.Description>
              {lowAttendanceStudents
                .map((r) => `${r.lastName}, ${r.firstName} (${r.attendancePct}%)`)
                .join(" · ")}
            </Alert.Description>
          </Alert.Content>
        </Alert.Root>
      )}

      <TabsRoot defaultSelectedKey="diaria">
        <TabListContainer>
          <TabList>
            <Tab id="diaria">Registro diario</Tab>
            <Tab id="mensual">Resumen mensual</Tab>
          </TabList>
          <TabIndicator />
        </TabListContainer>

        <TabPanel id="diaria" className="pt-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-foreground">Fecha:</span>
              <AttendanceDatePicker
                value={selectedDate}
                onChange={(d) => {
                  setSelectedDate(d);
                  setSaveStatus("idle");
                }}
              />
            </div>
            {loadingDaily ? (
              <div className="flex justify-center py-12">
                <Spinner />
              </div>
            ) : (
              <DailyView
                students={students}
                attendance={dailyAttendance}
                saving={saving}
                onStatusChange={handleStatusChange}
                onSave={handleSave}
                saveStatus={saveStatus}
              />
            )}
          </div>
        </TabPanel>

        <TabPanel id="mensual" className="pt-4">
          {loadingMonthly ? (
            <div className="flex justify-center py-12">
              <Spinner />
            </div>
          ) : (
            <MonthlyView
              data={monthlyData}
              month={selectedDate.month}
              year={selectedDate.year}
            />
          )}
        </TabPanel>
      </TabsRoot>
    </div>
  );
}
