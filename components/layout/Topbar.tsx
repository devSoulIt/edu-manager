"use client";

import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Button,
  AvatarRoot,
  AvatarFallback,
  DropdownRoot,
  DropdownTrigger,
  DropdownPopover,
  DropdownMenu,
  DropdownItem,
} from "@heroui/react";
import { Menu } from "lucide-react";
import { CourseSelector } from "@/components/layout/CourseSelector";
import type { SerializableCourse, SerializableUser } from "@/types";

const pageTitles: Record<string, string> = {
  "/dashboard": "Panel principal",
  "/dashboard/alumnos": "Alumnos",
  "/dashboard/notas": "Notas",
  "/dashboard/asistencia": "Asistencia",
  "/dashboard/calendario": "Calendario",
  "/dashboard/seguimiento": "Seguimiento",
  "/dashboard/configuracion": "Configuración",
};

interface TopbarProps {
  user: SerializableUser;
  courses: SerializableCourse[];
  onMobileMenuClick: () => void;
}

export function Topbar({ user, courses, onMobileMenuClick }: TopbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const title = pageTitles[pathname] ?? "EduManager";
  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="h-16 flex items-center gap-3 px-4 border-b border-default-200 bg-background shrink-0">
      {/* Hamburger button mobile */}
      <Button
        variant="ghost"
        isIconOnly
        className="md:hidden"
        onPress={onMobileMenuClick}
        aria-label="Abrir menú"
      >
        <Menu size={20} />
      </Button>

      {/* Título de página */}
      <h1 className="text-lg font-semibold text-foreground truncate">{title}</h1>

      <div className="ml-auto flex items-center gap-3">
        <CourseSelector courses={courses} />

        {/* Avatar + Dropdown */}
        <DropdownRoot>
          <DropdownTrigger>
            <button
              className="rounded-full focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
              aria-label="Menú de usuario"
            >
              <AvatarRoot size="sm">
                <AvatarFallback>{initials}</AvatarFallback>
              </AvatarRoot>
            </button>
          </DropdownTrigger>
          <DropdownPopover placement="bottom end">
            <DropdownMenu aria-label="Acciones de usuario">
              <DropdownItem
                id="profile"
                onAction={() => router.push("/dashboard/configuracion")}
              >
                Mi perfil
              </DropdownItem>
              <DropdownItem
                id="settings"
                onAction={() => router.push("/dashboard/configuracion")}
              >
                Configuración
              </DropdownItem>
              <DropdownItem
                id="logout"
                onAction={() => signOut({ callbackUrl: "/login" })}
                className="text-danger"
              >
                Cerrar sesión
              </DropdownItem>
            </DropdownMenu>
          </DropdownPopover>
        </DropdownRoot>
      </div>
    </header>
  );
}
