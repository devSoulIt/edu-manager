"use client";

import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Chip,
  DrawerRoot,
  DrawerContent,
  DrawerBody,
  DrawerBackdrop,
} from "@heroui/react";
import {
  LayoutDashboard,
  Users,
  FileText,
  CheckSquare,
  Calendar,
  BarChart2,
  Settings,
  LogOut,
  BookOpen,
} from "lucide-react";
import Link from "next/link";
import type { SerializableUser } from "@/types";

const navLinks = [
  { href: "/dashboard", label: "Inicio", Icon: LayoutDashboard },
  { href: "/dashboard/alumnos", label: "Alumnos", Icon: Users },
  { href: "/dashboard/notas", label: "Notas", Icon: FileText },
  { href: "/dashboard/asistencia", label: "Asistencia", Icon: CheckSquare },
  { href: "/dashboard/calendario", label: "Calendario", Icon: Calendar },
  { href: "/dashboard/seguimiento", label: "Seguimiento", Icon: BarChart2 },
  { href: "/dashboard/configuracion", label: "Configuración", Icon: Settings },
];

const planColors: Record<string, "default" | "accent" | "success" | "warning"> = {
  FREE: "default",
  PRO: "accent",
  SCHOOL: "success",
};

interface SidebarProps {
  user: SerializableUser;
  isMobileOpen: boolean;
  onMobileClose: () => void;
}

function SidebarContent({
  user,
  onLinkClick,
}: {
  user: SerializableUser;
  onLinkClick?: () => void;
}) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-5 border-b border-default-200">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <BookOpen size={16} className="text-white" />
        </div>
        <span className="font-bold text-foreground text-lg">EduManager</span>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navLinks.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={onLinkClick}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              isActive(href)
                ? "bg-primary/10 text-primary"
                : "text-default-600 hover:bg-default-100 hover:text-foreground"
            }`}
          >
            <Icon size={18} />
            {label}
          </Link>
        ))}
      </nav>

      {/* User info + logout */}
      <div className="border-t border-default-200 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{user.name}</p>
            <p className="text-xs text-default-500 truncate">{user.email}</p>
          </div>
          <Chip
            color={planColors[user.plan] ?? "default"}
            variant="soft"
            size="sm"
            className="shrink-0 ml-2"
          >
            {user.plan}
          </Chip>
        </div>

        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex items-center gap-2 w-full px-3 py-2 text-sm text-default-600 hover:text-danger hover:bg-danger/10 rounded-lg transition-colors"
        >
          <LogOut size={16} />
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}

export function Sidebar({ user, isMobileOpen, onMobileClose }: SidebarProps) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-64 flex-col bg-background border-r border-default-200 h-screen sticky top-0 shrink-0">
        <SidebarContent user={user} />
      </aside>

      {/* Mobile drawer */}
      <div className="md:hidden">
        <DrawerRoot
          isOpen={isMobileOpen}
          onOpenChange={(open) => { if (!open) onMobileClose(); }}
        >
          <DrawerBackdrop isDismissable />
          <DrawerContent placement="left" className="w-72 max-w-[85vw]">
            <DrawerBody className="p-0">
              <SidebarContent user={user} onLinkClick={onMobileClose} />
            </DrawerBody>
          </DrawerContent>
        </DrawerRoot>
      </div>
    </>
  );
}
