"use client";

import {
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectIndicator,
  SelectPopover,
  ListBox,
  ListBoxItem,
} from "@heroui/react";
import { useCourse } from "@/components/context/CourseContext";
import type { SerializableCourse } from "@/types";

interface CourseSelectorProps {
  courses: SerializableCourse[];
}

export function CourseSelector({ courses }: CourseSelectorProps) {
  const { selectedCourseId, setSelectedCourseId } = useCourse();

  if (courses.length === 0) {
    return (
      <span className="text-sm text-default-500 hidden sm:block">Sin cursos</span>
    );
  }

  return (
    <SelectRoot
      selectedKey={selectedCourseId ?? undefined}
      onSelectionChange={(key) => setSelectedCourseId(key as string)}
      placeholder="Seleccioná un curso"
      className="w-48 hidden sm:block"
      aria-label="Seleccioná un curso"
    >
      <SelectTrigger className="h-9 text-sm">
        <SelectValue />
        <SelectIndicator />
      </SelectTrigger>
      <SelectPopover>
        <ListBox aria-label="Cursos">
          {courses.map((c) => (
            <ListBoxItem
              key={c.id}
              id={c.id}
              textValue={`${c.subject} ${c.year}° ${c.division}`}
            >
              <span className="font-medium">{c.subject}</span>
              <span className="text-xs text-default-500 ml-1">
                {c.year}° {c.division}
              </span>
            </ListBoxItem>
          ))}
        </ListBox>
      </SelectPopover>
    </SelectRoot>
  );
}
