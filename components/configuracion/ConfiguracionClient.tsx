"use client";

import { useState, useTransition } from "react";
import { Button, Card, Chip, Spinner } from "@heroui/react";
import { createPortalSession } from "@/actions/stripe.actions";
import type { Plan, SerializableCourse } from "@/types";

type TabKey = "perfil" | "plan" | "cursos";

const TABS: { key: TabKey; label: string }[] = [
  { key: "perfil", label: "Perfil" },
  { key: "plan", label: "Plan y Facturación" },
  { key: "cursos", label: "Cursos" },
];

const PLAN_LABEL: Record<Plan, string> = {
  FREE: "Free",
  PRO: "Pro",
  SCHOOL: "School",
};

const PLAN_COLOR: Record<Plan, "default" | "primary" | "success"> = {
  FREE: "default",
  PRO: "primary",
  SCHOOL: "success",
};

interface Props {
  name: string;
  email: string;
  plan: Plan;
  renewalDate: string | null;
  courses: SerializableCourse[];
}

export function ConfiguracionClient({ name, email, plan, renewalDate, courses }: Props) {
  const [activeTab, setActiveTab] = useState<TabKey>("perfil");
  const [isPending, startTransition] = useTransition();

  function handlePortal() {
    startTransition(async () => {
      await createPortalSession();
    });
  }

  return (
    <div className="space-y-4 max-w-2xl">
      <h2 className="text-2xl font-bold text-foreground">Configuración</h2>

      {/* Tab bar */}
      <div className="flex gap-0 border-b border-default-200">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
              activeTab === t.key
                ? "border-primary text-primary"
                : "border-transparent text-default-500 hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Perfil */}
      {activeTab === "perfil" && (
        <Card>
          <Card.Content className="p-6 space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-default-500 uppercase tracking-wide">
                Nombre
              </p>
              <p className="text-sm font-medium text-foreground">{name}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-default-500 uppercase tracking-wide">
                Email
              </p>
              <p className="text-sm text-foreground">{email}</p>
            </div>
          </Card.Content>
        </Card>
      )}

      {/* Plan y Facturación */}
      {activeTab === "plan" && (
        <Card>
          <Card.Content className="p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-default-500 uppercase tracking-wide">
                  Plan actual
                </p>
                <Chip color={PLAN_COLOR[plan]} variant="soft">
                  {PLAN_LABEL[plan]}
                </Chip>
              </div>
              {renewalDate && (
                <div className="text-right space-y-1.5">
                  <p className="text-xs font-medium text-default-500 uppercase tracking-wide">
                    Próxima renovación
                  </p>
                  <p className="text-sm text-foreground">{renewalDate}</p>
                </div>
              )}
            </div>

            {plan === "FREE" ? (
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 space-y-2">
                <p className="text-sm font-semibold text-foreground">
                  Mejorá al plan PRO por $5 USD/mes
                </p>
                <p className="text-xs text-default-500">
                  Cursos ilimitados, alumnos ilimitados y exportación CSV.
                </p>
                <Button
                  variant="primary"
                  size="sm"
                  onPress={() => window.location.assign("/precios")}
                >
                  Ver planes
                </Button>
              </div>
            ) : (
              <Button
                variant="ghost"
                onPress={handlePortal}
                isDisabled={isPending}
              >
                {isPending ? (
                  <span className="flex items-center gap-2">
                    <Spinner size="sm" />
                    Redirigiendo...
                  </span>
                ) : (
                  "Gestionar suscripción"
                )}
              </Button>
            )}
          </Card.Content>
        </Card>
      )}

      {/* Cursos */}
      {activeTab === "cursos" && (
        <div className="space-y-3">
          {courses.length === 0 ? (
            <p className="text-sm text-default-400">Sin cursos creados.</p>
          ) : (
            courses.map((course) => (
              <Card key={course.id}>
                <Card.Content className="px-4 py-3">
                  <p className="text-sm font-medium text-foreground">{course.name}</p>
                  <p className="text-xs text-default-500 mt-0.5">
                    {course.subject} · {course.year}° · División {course.division}
                  </p>
                </Card.Content>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}
