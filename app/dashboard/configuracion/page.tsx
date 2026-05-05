import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { ConfiguracionClient } from "@/components/configuracion/ConfiguracionClient";
import type { Plan, SerializableCourse } from "@/types";

export default async function ConfiguracionPage() {
  const session = await auth();
  if (!session?.user?.email) return null;

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { courses: { orderBy: { createdAt: "desc" } } },
  });
  if (!user) return null;

  let renewalDate: string | null = null;
  if (user.stripeSubscriptionId) {
    try {
      const sub = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
      renewalDate = new Date(sub.current_period_end * 1000).toLocaleDateString("es-AR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    } catch {
      // Sin fecha si la consulta a Stripe falla
    }
  }

  const courses: SerializableCourse[] = user.courses.map((c) => ({
    id: c.id,
    name: c.name,
    year: c.year,
    division: c.division,
    subject: c.subject,
  }));

  return (
    <ConfiguracionClient
      name={user.name}
      email={user.email}
      plan={user.plan as Plan}
      renewalDate={renewalDate}
      courses={courses}
    />
  );
}
