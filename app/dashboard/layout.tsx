import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getCourses } from "@/actions/course.actions";
import { DashboardShell } from "@/components/layout/DashboardShell";
import type { SerializableCourse, SerializableUser } from "@/types";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [dbUser, rawCourses] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, name: true, email: true, plan: true },
    }),
    getCourses(session.user.id),
  ]);

  if (!dbUser) redirect("/login");

  const user: SerializableUser = {
    id: dbUser.id,
    name: dbUser.name,
    email: dbUser.email,
    plan: dbUser.plan,
  };

  const courses: SerializableCourse[] = rawCourses.map((c) => ({
    id: c.id,
    name: c.name,
    year: c.year,
    division: c.division,
    subject: c.subject,
  }));

  return (
    <DashboardShell user={user} courses={courses}>
      {children}
    </DashboardShell>
  );
}
