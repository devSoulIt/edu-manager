"use client";

import { useTransition } from "react";
import { Button, Card, Chip, Spinner } from "@heroui/react";
import { Check, X, Zap } from "lucide-react";
import { createCheckoutSession } from "@/actions/stripe.actions";
import type { Plan } from "@/types";

interface PlanFeature {
  label: string;
  included: boolean;
}

interface PlanConfig {
  key: Plan;
  name: string;
  price: string;
  priceNote: string;
  priceId: string;
  features: PlanFeature[];
  popular?: boolean;
}

const PLANS: (proPriceId: string, schoolPriceId: string) => PlanConfig[] = (pro, school) => [
  {
    key: "FREE",
    name: "Free",
    price: "$0",
    priceNote: "para siempre",
    priceId: "",
    features: [
      { label: "1 curso", included: true },
      { label: "Hasta 40 alumnos", included: true },
      { label: "Asistencia y notas", included: true },
      { label: "Calendario de eventos", included: true },
      { label: "Exportar CSV", included: false },
      { label: "Cursos ilimitados", included: false },
      { label: "Soporte prioritario", included: false },
    ],
  },
  {
    key: "PRO",
    name: "Pro",
    price: "$5",
    priceNote: "USD/mes",
    priceId: pro,
    popular: true,
    features: [
      { label: "Cursos ilimitados", included: true },
      { label: "Alumnos ilimitados", included: true },
      { label: "Asistencia y notas", included: true },
      { label: "Calendario de eventos", included: true },
      { label: "Exportar CSV", included: true },
      { label: "Múltiples profesores", included: false },
      { label: "Soporte prioritario", included: false },
    ],
  },
  {
    key: "SCHOOL",
    name: "School",
    price: "$15",
    priceNote: "USD/mes",
    priceId: school,
    features: [
      { label: "Cursos ilimitados", included: true },
      { label: "Alumnos ilimitados", included: true },
      { label: "Asistencia y notas", included: true },
      { label: "Calendario de eventos", included: true },
      { label: "Exportar CSV", included: true },
      { label: "Múltiples profesores", included: true },
      { label: "Soporte prioritario", included: true },
    ],
  },
];

function PricingCard({
  plan,
  currentPlan,
}: {
  plan: PlanConfig;
  currentPlan: Plan;
}) {
  const [isPending, startTransition] = useTransition();
  const isCurrent = currentPlan === plan.key;
  const isFree = plan.key === "FREE";

  function handleSelect() {
    if (isCurrent || isFree) return;
    startTransition(async () => {
      await createCheckoutSession(plan.priceId);
    });
  }

  return (
    <Card
      className={`relative flex flex-col ${
        plan.popular
          ? "border-2 border-primary shadow-lg shadow-primary/10"
          : ""
      }`}
    >
      {plan.popular && (
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10">
          <Chip color="primary" variant="solid" size="sm">
            Más popular
          </Chip>
        </div>
      )}
      <Card.Content className="p-6 flex flex-col gap-5 h-full">
        <div>
          <p className="text-base font-bold text-foreground">{plan.name}</p>
          <div className="mt-1 flex items-end gap-1">
            <span className="text-3xl font-extrabold text-foreground">{plan.price}</span>
            <span className="text-sm text-default-500 mb-1">{plan.priceNote}</span>
          </div>
        </div>

        <ul className="space-y-2 flex-1">
          {plan.features.map((f) => (
            <li key={f.label} className="flex items-center gap-2 text-sm">
              {f.included ? (
                <Check size={14} className="text-success shrink-0" />
              ) : (
                <X size={14} className="text-default-300 shrink-0" />
              )}
              <span className={f.included ? "text-foreground" : "text-default-400"}>
                {f.label}
              </span>
            </li>
          ))}
        </ul>

        <Button
          variant={plan.popular ? "primary" : "ghost"}
          fullWidth
          isDisabled={isCurrent || isFree || isPending}
          onPress={handleSelect}
        >
          {isPending ? (
            <span className="flex items-center gap-2">
              <Spinner size="sm" />
              Redirigiendo...
            </span>
          ) : isCurrent ? (
            "Plan actual"
          ) : isFree ? (
            "Plan base"
          ) : (
            <span className="flex items-center gap-1.5">
              <Zap size={14} />
              Elegir plan
            </span>
          )}
        </Button>
      </Card.Content>
    </Card>
  );
}

export function PreciosClient({
  currentPlan,
  proPriceId,
  schoolPriceId,
}: {
  currentPlan: Plan;
  proPriceId: string;
  schoolPriceId: string;
}) {
  const plans = PLANS(proPriceId, schoolPriceId);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Planes</h2>
        <p className="text-sm text-default-500 mt-1">
          Elegí el plan que mejor se adapta a tus necesidades.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4">
        {plans.map((plan) => (
          <PricingCard key={plan.key} plan={plan} currentPlan={currentPlan} />
        ))}
      </div>
    </div>
  );
}
