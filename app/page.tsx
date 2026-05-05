import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { SocialProof } from "@/components/landing/SocialProof";
import { CustomerCounter } from "@/components/landing/CustomerCounter";
import { Pricing } from "@/components/landing/Pricing";
import { FinalCta } from "@/components/landing/FinalCta";

export default function LandingPage() {
  return (
    <main className="flex flex-col min-h-screen bg-white text-zinc-900">
      <Hero />
      <Features />
      <SocialProof />
      <CustomerCounter />
      <Pricing />
      <FinalCta />
    </main>
  );
}
