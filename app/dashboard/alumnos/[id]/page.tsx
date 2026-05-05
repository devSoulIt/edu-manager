import { notFound } from "next/navigation";
import Link from "next/link";
import { Card, Chip, Button } from "@heroui/react";
import { ArrowLeft } from "lucide-react";
import { getStudentById } from "@/actions/student.actions";
import { StudentProfileTabs } from "@/components/alumnos/StudentProfileTabs";

interface Props {
  params: Promise<{ id: string }>;
}

function getStatusChip(avg: number | null) {
  if (avg === null) return <Chip variant="soft" size="sm">Sin datos</Chip>;
  if (avg < 4) return <Chip color="danger" variant="soft" size="sm">Crítico</Chip>;
  if (avg <= 6) return <Chip color="warning" variant="soft" size="sm">Atención</Chip>;
  return <Chip color="success" variant="soft" size="sm">Regular</Chip>;
}

export default async function AlumnoPerfilPage({ params }: Props) {
  const { id } = await params;
  const student = await getStudentById(id);

  if (!student) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/alumnos">
          <Button variant="ghost" size="sm" className="mb-2">
            <ArrowLeft size={16} className="mr-1" />
            Volver a Alumnos
          </Button>
        </Link>
        <h2 className="text-2xl font-bold text-foreground">
          {student.lastName}, {student.firstName}
        </h2>
      </div>

      <Card>
        <Card.Header>
          <Card.Title>Datos del alumno</Card.Title>
        </Card.Header>
        <Card.Content>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-default-500">Apellido</p>
              <p className="text-sm font-medium text-foreground mt-0.5">
                {student.lastName}
              </p>
            </div>
            <div>
              <p className="text-xs text-default-500">Nombre</p>
              <p className="text-sm font-medium text-foreground mt-0.5">
                {student.firstName}
              </p>
            </div>
            <div>
              <p className="text-xs text-default-500">DNI</p>
              <p className="text-sm font-medium text-foreground mt-0.5">
                {student.dni ?? "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-default-500 mb-1">Estado</p>
              {getStatusChip(student.avgScore)}
            </div>
            <div>
              <p className="text-xs text-default-500">Promedio</p>
              <p className="text-sm font-medium text-foreground mt-0.5">
                {student.avgScore !== null ? student.avgScore.toFixed(1) : "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-default-500">Asistencia</p>
              <p className="text-sm font-medium text-foreground mt-0.5">
                {student.attendancePct !== null
                  ? `${student.attendancePct}%`
                  : "—"}
              </p>
            </div>
          </div>
        </Card.Content>
      </Card>

      <Card>
        <Card.Content className="pt-4">
          <StudentProfileTabs
            grades={student.grades}
            attendance={student.attendance}
            followUpNotes={student.followUpNotes}
          />
        </Card.Content>
      </Card>
    </div>
  );
}
