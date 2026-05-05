"use server";

import { prisma } from "@/lib/prisma";
import { resend } from "@/lib/resend";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import type { ActionResponse, EventFormData, EventType, SerializableEvent } from "@/types";

const TYPE_LABEL: Record<EventType, string> = {
  PARCIAL: "Parcial",
  TP: "Trabajo Práctico",
  INSTITUTIONAL: "Institucional",
  OTHER: "Otro",
};

function toSerializable(e: {
  id: string;
  title: string;
  date: Date;
  type: string;
  description: string | null;
  courseId: string;
}): SerializableEvent {
  return {
    id: e.id,
    title: e.title,
    date: e.date.toISOString(),
    type: e.type as EventType,
    description: e.description,
    courseId: e.courseId,
  };
}

function buildReminderHtml(data: EventFormData): string {
  const eventDate = new Date(data.date);
  const displayDate = new Date(
    eventDate.getUTCFullYear(),
    eventDate.getUTCMonth(),
    eventDate.getUTCDate()
  ).toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;">
      <h2 style="color:#1a1a1a;margin-bottom:8px;">Recordatorio de evento</h2>
      <p style="color:#52525b;margin-bottom:16px;">
        El siguiente evento está programado para dentro de 3 días:
      </p>
      <div style="background:#f4f4f5;border-radius:8px;padding:16px;margin-bottom:16px;">
        <p style="margin:0 0 4px;font-size:16px;font-weight:600;color:#18181b;">${data.title}</p>
        <p style="margin:0 0 2px;font-size:14px;color:#71717a;">Tipo: ${TYPE_LABEL[data.type]}</p>
        <p style="margin:0;font-size:14px;color:#71717a;">Fecha: ${displayDate}</p>
        ${data.description ? `<p style="margin:8px 0 0;font-size:14px;color:#3f3f46;">${data.description}</p>` : ""}
      </div>
      <p style="color:#a1a1aa;font-size:12px;">Este recordatorio fue generado automáticamente por EduManager.</p>
    </div>
  `;
}

export async function createEvent(
  data: EventFormData
): Promise<ActionResponse<SerializableEvent>> {
  try {
    const session = await auth();

    const event = await prisma.event.create({
      data: {
        title: data.title.trim(),
        date: data.date,
        type: data.type,
        description: data.description?.trim() || null,
        courseId: data.courseId,
      },
    });

    if (resend && session?.user?.email) {
      const reminderDate = new Date(data.date);
      reminderDate.setUTCDate(reminderDate.getUTCDate() - 3);

      if (reminderDate > new Date()) {
        resend.emails
          .send({
            from: process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev",
            to: session.user.email,
            subject: `Recordatorio: ${data.title} en 3 días`,
            html: buildReminderHtml(data),
            scheduledAt: reminderDate.toISOString(),
          })
          .catch(() => {});
      }
    }

    revalidatePath("/calendario");
    return { success: true, data: toSerializable(event) };
  } catch {
    return { success: false, error: "Error al crear el evento" };
  }
}

export async function deleteEvent(id: string): Promise<ActionResponse> {
  try {
    await prisma.event.delete({ where: { id } });
    revalidatePath("/calendario");
    return { success: true, data: undefined };
  } catch {
    return { success: false, error: "Error al eliminar el evento" };
  }
}

export async function getEventsByMonth(
  courseId: string,
  month: number,
  year: number
): Promise<SerializableEvent[]> {
  try {
    const start = new Date(Date.UTC(year, month - 1, 1));
    const end = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
    const events = await prisma.event.findMany({
      where: { courseId, date: { gte: start, lte: end } },
      orderBy: { date: "asc" },
    });
    return events.map(toSerializable);
  } catch {
    return [];
  }
}

export async function getUpcomingEvents(
  courseId: string,
  limit = 10
): Promise<SerializableEvent[]> {
  try {
    const now = new Date();
    now.setUTCHours(0, 0, 0, 0);
    const events = await prisma.event.findMany({
      where: { courseId, date: { gte: now } },
      orderBy: { date: "asc" },
      take: limit,
    });
    return events.map(toSerializable);
  } catch {
    return [];
  }
}
