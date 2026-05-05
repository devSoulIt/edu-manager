"use client";

import { useState } from "react";
import { CourseProvider } from "@/components/context/CourseContext";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import type { SerializableCourse, SerializableUser } from "@/types";

interface DashboardShellProps {
  user: SerializableUser;
  courses: SerializableCourse[];
  children: React.ReactNode;
}

export function DashboardShell({ user, courses, children }: DashboardShellProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <CourseProvider initialCourseId={courses[0]?.id ?? null}>
      <div className="min-h-screen flex bg-default-50">
        <Sidebar
          user={user}
          isMobileOpen={isMobileOpen}
          onMobileClose={() => setIsMobileOpen(false)}
        />
        <div className="flex-1 flex flex-col min-w-0">
          <Topbar
            user={user}
            courses={courses}
            onMobileMenuClick={() => setIsMobileOpen(true)}
          />
          <main className="flex-1 p-4 md:p-6">{children}</main>
        </div>
      </div>
    </CourseProvider>
  );
}
