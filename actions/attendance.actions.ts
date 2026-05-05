"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import type {
  ActionResponse,
  AttendanceStatus,
  AttendanceDayRecord,
  MonthlyAttendanceData,
} from "@/types";

function toUtcMidnight(dateStr: string): Date {
  return new Date(dateStr + "T00:00:00.000Z");
}

export async function upsertAttendance(
  courseId: string,
  date: string,
  records: AttendanceDayRecord[]
): Promise<ActionResponse> {
  try {
    const dateObj = toUtcMidnight(date);
    await prisma.$transaction(
      records.map((r) =>
        prisma.attendanceRecord.upsert({
          where: { studentId_date: { studentId: r.studentId, date: dateObj } },
          create: { studentId: r.studentId, courseId, date: dateObj, status: r.status },
          update: { status: r.status },
        })
      )
    );
    revalidatePath("/asistencia");
    return { success: true, data: undefined };
  } catch {
    return { success: false, error: "Error al guardar la asistencia" };
  }
}

export async function getAttendanceByDate(
  courseId: string,
  date: string
): Promise<ActionResponse<AttendanceDayRecord[]>> {
  try {
    const start = new Date(date + "T00:00:00.000Z");
    const end = new Date(date + "T23:59:59.999Z");
    const records = await prisma.attendanceRecord.findMany({
      where: { courseId, date: { gte: start, lte: end } },
      select: { studentId: true, status: true },
    });
    return {
      success: true,
      data: records.map((r) => ({
        studentId: r.studentId,
        status: r.status as AttendanceStatus,
      })),
    };
  } catch {
    return { success: false, error: "Error al cargar la asistencia" };
  }
}

export async function getMonthlyAttendance(
  courseId: string,
  month: number,
  year: number
): Promise<ActionResponse<MonthlyAttendanceData>> {
  try {
    const startOfMonth = new Date(Date.UTC(year, month - 1, 1));
    const endOfMonth = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();

    const students = await prisma.student.findMany({
      where: { courseId },
      include: {
        attendance: {
          where: { courseId, date: { gte: startOfMonth, lte: endOfMonth } },
          select: { date: true, status: true },
        },
      },
      orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
    });

    const rows = students.map((s) => {
      const days: Record<number, AttendanceStatus> = {};
      for (const r of s.attendance) {
        const day = new Date(r.date).getUTCDate();
        days[day] = r.status as AttendanceStatus;
      }
      const totalDays = Object.keys(days).length;
      const presentDays = Object.values(days).filter((st) => st === "PRESENT").length;
      const attendancePct =
        totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : null;
      return {
        studentId: s.id,
        firstName: s.firstName,
        lastName: s.lastName,
        days,
        presentDays,
        totalDays,
        attendancePct,
      };
    });

    return { success: true, data: { rows, daysInMonth } };
  } catch {
    return { success: false, error: "Error al cargar el resumen mensual" };
  }
}
