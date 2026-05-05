import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  Card,
  Chip,
  Table,
  TableRoot,
  TableContent,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
} from "@heroui/react";
import { Users, TrendingUp, CalendarCheck, CalendarClock } from "lucide-react";

async function getDashboardData(userId: string) {
  const now = new Date();
  const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    totalStudents,
    allGrades,
    attendanceThisMonth,
    nextEvent,
    studentsWithGrades,
    upcomingEvents,
  ] = await Promise.all([
    prisma.student.count({ where: { course: { userId } } }),
    prisma.grade.findMany({
      where: { student: { course: { userId } }, score: { not: null } },
      select: { score: true },
    }),
    prisma.attendanceRecord.findMany({
      where: { course: { userId }, date: { gte: firstDayOfMonth } },
      select: { status: true },
    }),
    prisma.event.findFirst({
      where: { course: { userId }, date: { gte: now } },
      orderBy: { date: "asc" },
      select: { date: true },
    }),
    prisma.student.findMany({
      where: { course: { userId } },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        grades: { select: { score: true }, where: { score: { not: null } } },
        course: { select: { subject: true, year: true, division: true } },
      },
    }),
    prisma.event.findMany({
      where: { course: { userId }, date: { gte: now } },
      orderBy: { date: "asc" },
      take: 5,
      select: { id: true, title: true, date: true, type: true },
    }),
  ]);

  const avgGrade =
    allGrades.length > 0
      ? allGrades.reduce((sum, g) => sum + (g.score ?? 0), 0) / allGrades.length
      : null;

  const presentCount = attendanceThisMonth.filter(
    (a) => a.status === "PRESENT"
  ).length;
  const attendancePct =
    attendanceThisMonth.length > 0
      ? Math.round((presentCount / attendanceThisMonth.length) * 100)
      : null;

  const daysToNextEvent = nextEvent
    ? Math.ceil((nextEvent.date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    : null;

  const atRiskStudents = studentsWithGrades
    .map((s) => ({
      id: s.id,
      name: `${s.firstName} ${s.lastName}`,
      course: `${s.course.subject} ${s.course.year}°${s.course.division}`,
      avg:
        s.grades.length > 0
          ? s.grades.reduce((sum, g) => sum + (g.score ?? 0), 0) / s.grades.length
          : null,
    }))
    .filter((s) => s.avg !== null && s.avg < 4)
    .slice(0, 10);

  return {
    totalStudents,
    avgGrade,
    attendancePct,
    daysToNextEvent,
    atRiskStudents,
    upcomingEvents,
  };
}

const eventTypeLabels: Record<string, string> = {
  PARCIAL: "Parcial",
  TP: "TP",
  INSTITUTIONAL: "Institucional",
  OTHER: "Otro",
};

interface MetricCardProps {
  title: string;
  value: string;
  subtitle: string;
  Icon: React.ElementType;
}

function MetricCard({ title, value, subtitle, Icon }: MetricCardProps) {
  return (
    <Card>
      <Card.Content className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-default-500 font-medium">{title}</p>
            <p className="text-3xl font-bold text-foreground mt-1">{value}</p>
            <p className="text-xs text-default-400 mt-1">{subtitle}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <Icon size={20} className="text-primary" />
          </div>
        </div>
      </Card.Content>
    </Card>
  );
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const {
    totalStudents,
    avgGrade,
    attendancePct,
    daysToNextEvent,
    atRiskStudents,
    upcomingEvents,
  } = await getDashboardData(session.user.id);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">
          Bienvenido, {session.user.name?.split(" ")[0]}
        </h2>
        <p className="text-default-500 text-sm mt-1">
          Resumen general de tus cursos
        </p>
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          title="Total alumnos"
          value={totalStudents.toString()}
          subtitle="en todos tus cursos"
          Icon={Users}
        />
        <MetricCard
          title="Promedio general"
          value={avgGrade !== null ? avgGrade.toFixed(1) : "—"}
          subtitle="sobre 10 puntos"
          Icon={TrendingUp}
        />
        <MetricCard
          title="Asistencia del mes"
          value={attendancePct !== null ? `${attendancePct}%` : "—"}
          subtitle="presentes este mes"
          Icon={CalendarCheck}
        />
        <MetricCard
          title="Próximo evento"
          value={daysToNextEvent !== null ? `${daysToNextEvent}d` : "—"}
          subtitle={daysToNextEvent !== null ? "días restantes" : "sin eventos"}
          Icon={CalendarClock}
        />
      </div>

      {/* Tabla + eventos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Alumnos en riesgo */}
        <Card>
          <Card.Header>
            <Card.Title>Alumnos en riesgo</Card.Title>
            <Card.Description>Promedio inferior a 4.0</Card.Description>
          </Card.Header>
          <Card.Content>
            {atRiskStudents.length === 0 ? (
              <p className="text-sm text-default-500 py-4 text-center">
                No hay alumnos en riesgo
              </p>
            ) : (
              <TableRoot>
                <TableContent>
                  <TableHeader>
                    <TableColumn>Alumno</TableColumn>
                    <TableColumn>Curso</TableColumn>
                    <TableColumn>Promedio</TableColumn>
                  </TableHeader>
                  <TableBody>
                    {atRiskStudents.map((student) => (
                      <TableRow key={student.id}>
                        <TableCell className="font-medium text-sm">
                          {student.name}
                        </TableCell>
                        <TableCell className="text-sm text-default-500">
                          {student.course}
                        </TableCell>
                        <TableCell>
                          <Chip color="danger" variant="soft" size="sm">
                            {student.avg?.toFixed(1)}
                          </Chip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </TableContent>
              </TableRoot>
            )}
          </Card.Content>
        </Card>

        {/* Próximos eventos */}
        <Card>
          <Card.Header>
            <Card.Title>Próximos eventos</Card.Title>
            <Card.Description>Evaluaciones y actividades</Card.Description>
          </Card.Header>
          <Card.Content>
            {upcomingEvents.length === 0 ? (
              <p className="text-sm text-default-500 py-4 text-center">
                No hay eventos próximos
              </p>
            ) : (
              <div className="space-y-3">
                {upcomingEvents.map((event) => (
                  <div
                    key={event.id}
                    className="flex items-center justify-between py-2 border-b border-default-100 last:border-0"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {event.title}
                      </p>
                      <p className="text-xs text-default-500">
                        {new Date(event.date).toLocaleDateString("es-AR", {
                          day: "numeric",
                          month: "long",
                        })}
                      </p>
                    </div>
                    <Chip variant="soft" size="sm">
                      {eventTypeLabels[event.type] ?? event.type}
                    </Chip>
                  </div>
                ))}
              </div>
            )}
          </Card.Content>
        </Card>
      </div>
    </div>
  );
}
