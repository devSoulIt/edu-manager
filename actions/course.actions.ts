"use server";

import { prisma } from "@/lib/prisma";
import type { ActionResponse, CourseFormData } from "@/types";

export async function createCourse(
  _data: CourseFormData & { userId: string }
): Promise<ActionResponse> {
  return { success: false, error: "No implementado" };
}

export async function getCourses(_userId: string) {
  return prisma.course.findMany({ where: { userId: _userId } });
}
