"use server";

import type { ActionResponse, GradeFormData } from "@/types";

export async function upsertGrade(
  _data: GradeFormData
): Promise<ActionResponse> {
  return { success: false, error: "No implementado" };
}
