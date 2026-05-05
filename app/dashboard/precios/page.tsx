import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PreciosClient } from "@/components/precios/PreciosClient";
import type { Plan } from "@/types";

export default async function PreciosPage() {
  const session = await auth();
  let currentPlan: Plan = "FREE";

  if (session?.user?.email) {
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { plan: true },
    });
    currentPlan = (user?.plan as Plan) ?? "FREE";
  }

  return (
    <PreciosClient
      currentPlan={currentPlan}
      proPriceId={process.env.STRIPE_PRO_PRICE_ID ?? ""}
      schoolPriceId={process.env.STRIPE_SCHOOL_PRICE_ID ?? ""}
    />
  );
}
