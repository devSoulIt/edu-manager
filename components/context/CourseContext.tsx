"use client";

import { createContext, useContext, useState } from "react";

interface CourseContextType {
  selectedCourseId: string | null;
  setSelectedCourseId: (id: string | null) => void;
}

const CourseContext = createContext<CourseContextType>({} as CourseContextType);

export function CourseProvider({
  children,
  initialCourseId,
}: {
  children: React.ReactNode;
  initialCourseId: string | null;
}) {
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(
    initialCourseId
  );

  return (
    <CourseContext.Provider value={{ selectedCourseId, setSelectedCourseId }}>
      {children}
    </CourseContext.Provider>
  );
}

export function useCourse() {
  return useContext(CourseContext);
}
