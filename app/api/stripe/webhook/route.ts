import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { resend } from "@/lib/resend";
import { headers } from "next/headers";
import type { Plan } from "@/types";
import Stripe from "stripe";

function planFromPriceId(priceId: string): Plan {
  if (priceId === process.env.STRIPE_PRO_PRICE_ID) return "PRO";
  if (priceId === process.env.STRIPE_SCHOOL_PRICE_ID) return "SCHOOL";
  return "FREE";
}

export async function POST(req: Request) {
  const body = await req.text();
  const sig = headers().get("stripe-signature");
  if (!sig) return new Response("Missing signature", { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch {
    return new Response("Webhook signature verification failed", { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.userId;
      if (userId && session.subscription) {
        const sub = await stripe.subscriptions.retrieve(
          session.subscription as string
        );
        const priceId = sub.items.data[0]?.price.id ?? "";
        await prisma.user.update({
          where: { id: userId },
          data: {
            plan: planFromPriceId(priceId),
            stripeSubscriptionId: sub.id,
            stripeCustomerId: sub.customer as string,
          },
        });
      }
    }

    if (event.type === "customer.subscription.deleted") {
      const sub = event.data.object as Stripe.Subscription;
      await prisma.user.updateMany({
        where: { stripeSubscriptionId: sub.id },
        data: { plan: "FREE", stripeSubscriptionId: null },
      });
    }

    if (event.type === "invoice.payment_failed") {
      const invoice = event.data.object as Stripe.Invoice;
      const customerId =
        typeof invoice.customer === "string" ? invoice.customer : null;
      if (customerId) {
        const user = await prisma.user.findFirst({
          where: { stripeCustomerId: customerId },
        });
        if (user && resend) {
          resend.emails
            .send({
              from: process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev",
              to: user.email,
              subject: "Problema con el pago de tu suscripción",
              html: `
                <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;">
                  <h2 style="color:#1a1a1a;margin-bottom:8px;">Pago fallido</h2>
                  <p style="color:#52525b;margin-bottom:12px;">
                    Hola ${user.name}, no pudimos procesar el pago de tu suscripción a EduManager.
                  </p>
                  <p style="color:#52525b;margin-bottom:16px;">
                    Por favor actualizá tu método de pago para seguir usando las funciones premium.
                  </p>
                  <p style="color:#a1a1aa;font-size:12px;">EduManager</p>
                </div>
              `,
            })
            .catch(() => {});
        }
      }
    }
  } catch {
    return new Response("Internal error", { status: 500 });
  }

  return new Response("OK");
}
