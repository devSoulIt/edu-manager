import type { Plan } from "@/types";

export const PLAN_LIMITS = {
  FREE:   { maxCourses: 1,        maxStudents: 40,       canExport: false },
  PRO:    { maxCourses: Infinity,  maxStudents: Infinity,  canExport: true  },
  SCHOOL: { maxCourses: Infinity,  maxStudents: Infinity,  canExport: true  },
} as const;

export function canCreateCourse(plan: Plan, currentCourseCount: number): boolean {
  return currentCourseCount < PLAN_LIMITS[plan].maxCourses;
}

export function canAddStudent(plan: Plan, currentStudentCount: number): boolean {
  return currentStudentCount < PLAN_LIMITS[plan].maxStudents;
}

export function canExportCSV(plan: Plan): boolean {
  return PLAN_LIMITS[plan].canExport;
}
