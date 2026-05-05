"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import type {
  ActionResponse,
  StudentFormData,
  UpdateStudentFormData,
  SerializableStudent,
  StudentDetail,
  CSVStudentRow,
} from "@/types";

function toSerializable(student: {
  id: string;
  firstName: string;
  lastName: string;
  dni: string | null;
  courseId: string;
  grades: { score: number | null }[];
  attendance: { status: string }[];
}): SerializableStudent {
  const scores = student.grades
    .filter((g) => g.score !== null)
    .map((g) => g.score!);
  const avgScore =
    scores.length > 0
      ? scores.reduce((a, b) => a + b, 0) / scores.length
      : null;
  const total = student.attendance.length;
  const present = student.attendance.filter((a) => a.status === "PRESENT").length;
  const attendancePct = total > 0 ? Math.round((present / total) * 100) : null;

  return {
    id: student.id,
    firstName: student.firstName,
    lastName: student.lastName,
    dni: student.dni,
    courseId: student.courseId,
    avgScore,
    attendancePct,
  };
}

export async function getStudentsByCourse(
  courseId: string
): Promise<SerializableStudent[]> {
  const students = await prisma.student.findMany({
    where: { courseId },
    include: {
      grades: { select: { score: true } },
      attendance: { select: { status: true } },
    },
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
  });

  return students.map(toSerializable);
}

export async function getStudentById(id: string): Promise<StudentDetail | null> {
  const student = await prisma.student.findUnique({
    where: { id },
    include: {
      grades: {
        include: {
          evaluation: {
            select: { id: true, name: true, type: true, date: true, maxScore: true },
          },
        },
        orderBy: { evaluation: { date: "asc" } },
      },
      attendance: { orderBy: { date: "desc" } },
      followUpNotes: { orderBy: { date: "desc" } },
    },
  });

  if (!student) return null;

  const base = toSerializable({
    ...student,
    grades: student.grades,
    attendance: student.attendance,
  });

  return {
    ...base,
    grades: student.grades.map((g) => ({
      id: g.id,
      score: g.score,
      notes: g.notes,
      evaluation: {
        id: g.evaluation.id,
        name: g.evaluation.name,
        type: g.evaluation.type,
        date: g.evaluation.date.toISOString(),
        maxScore: g.evaluation.maxScore,
      },
    })),
    attendance: student.attendance.map((a) => ({
      id: a.id,
      date: a.date.toISOString(),
      status: a.status,
    })),
    followUpNotes: student.followUpNotes.map((n) => ({
      id: n.id,
      note: n.note,
      date: n.date.toISOString(),
      authorId: n.authorId,
    })),
  };
}

export async function createStudent(
  data: StudentFormData
): Promise<ActionResponse<SerializableStudent>> {
  try {
    const student = await prisma.student.create({
      data: {
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        dni: data.dni?.trim() || null,
        courseId: data.courseId,
      },
      include: {
        grades: { select: { score: true } },
        attendance: { select: { status: true } },
      },
    });
    revalidatePath("/alumnos");
    return { success: true, data: toSerializable(student) };
  } catch {
    return { success: false, error: "Error al crear el alumno" };
  }
}

export async function updateStudent(
  id: string,
  data: UpdateStudentFormData
): Promise<ActionResponse<SerializableStudent>> {
  try {
    const student = await prisma.student.update({
      where: { id },
      data: {
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        dni: data.dni?.trim() || null,
      },
      include: {
        grades: { select: { score: true } },
        attendance: { select: { status: true } },
      },
    });
    revalidatePath("/alumnos");
    revalidatePath(`/alumnos/${id}`);
    return { success: true, data: toSerializable(student) };
  } catch {
    return { success: false, error: "Error al actualizar el alumno" };
  }
}

export async function deleteStudent(id: string): Promise<ActionResponse> {
  try {
    await prisma.$transaction([
      prisma.grade.deleteMany({ where: { studentId: id } }),
      prisma.attendanceRecord.deleteMany({ where: { studentId: id } }),
      prisma.followUpNote.deleteMany({ where: { studentId: id } }),
      prisma.student.delete({ where: { id } }),
    ]);
    revalidatePath("/alumnos");
    return { success: true, data: undefined };
  } catch {
    return { success: false, error: "Error al eliminar el alumno" };
  }
}

export async function importStudentsFromCSV(
  rows: CSVStudentRow[],
  courseId: string
): Promise<ActionResponse<{ imported: number; skipped: number }>> {
  try {
    const result = await prisma.student.createMany({
      data: rows.map((r) => ({
        firstName: r.firstName.trim(),
        lastName: r.lastName.trim(),
        dni: r.dni?.trim() || null,
        courseId,
      })),
      skipDuplicates: true,
    });
    revalidatePath("/alumnos");
    return {
      success: true,
      data: { imported: result.count, skipped: rows.length - result.count },
    };
  } catch {
    return { success: false, error: "Error al importar los alumnos" };
  }
}
