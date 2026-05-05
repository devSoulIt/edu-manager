"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import type {
  ActionResponse,
  FollowUpNoteFormData,
  StudentFollowUpNote,
  SeguimientoStudentRow,
} from "@/types";

export async function getStudentsForSeguimiento(
  courseId: string
): Promise<SeguimientoStudentRow[]> {
  try {
    const students = await prisma.student.findMany({
      where: { courseId },
      orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
      include: {
        grades: { where: { score: { not: null } } },
        attendance: true,
        followUpNotes: { select: { id: true } },
      },
    });

    return students.map((s) => {
      const scores = s.grades.map((g) => g.score as number);
      const avgScore =
        scores.length > 0
          ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
          : null;

      const total = s.attendance.length;
      const present = s.attendance.filter(
        (a) => a.status === "PRESENT" || a.status === "LATE"
      ).length;
      const attendancePct = total > 0 ? Math.round((present / total) * 100) : null;

      return {
        id: s.id,
        firstName: s.firstName,
        lastName: s.lastName,
        avgScore,
        attendancePct,
        noteCount: s.followUpNotes.length,
      };
    });
  } catch {
    return [];
  }
}

export async function getStudentSummary(
  studentId: string
): Promise<ActionResponse<{ avgScore: number | null; attendancePct: number | null; noteCount: number }>> {
  try {
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: {
        grades: { where: { score: { not: null } } },
        attendance: true,
        followUpNotes: { select: { id: true } },
      },
    });

    if (!student) return { success: false, error: "Alumno no encontrado" };

    const scores = student.grades.map((g) => g.score as number);
    const avgScore =
      scores.length > 0
        ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
        : null;

    const total = student.attendance.length;
    const present = student.attendance.filter(
      (a) => a.status === "PRESENT" || a.status === "LATE"
    ).length;
    const attendancePct = total > 0 ? Math.round((present / total) * 100) : null;

    return {
      success: true,
      data: { avgScore, attendancePct, noteCount: student.followUpNotes.length },
    };
  } catch {
    return { success: false, error: "Error al obtener resumen" };
  }
}

export async function getFollowUpNotes(
  studentId: string
): Promise<StudentFollowUpNote[]> {
  try {
    const notes = await prisma.followUpNote.findMany({
      where: { studentId },
      orderBy: { date: "desc" },
    });
    return notes.map((n) => ({
      id: n.id,
      note: n.note,
      date: n.date.toISOString(),
      authorId: n.authorId,
    }));
  } catch {
    return [];
  }
}

export async function createFollowUpNote(
  data: FollowUpNoteFormData
): Promise<ActionResponse> {
  try {
    const session = await auth();
    if (!session?.user?.id) return { success: false, error: "No autenticado" };

    await prisma.followUpNote.create({
      data: {
        note: data.note.trim(),
        studentId: data.studentId,
        authorId: session.user.id,
      },
    });

    revalidatePath("/seguimiento");
    return { success: true, data: undefined };
  } catch {
    return { success: false, error: "Error al guardar la nota" };
  }
}
