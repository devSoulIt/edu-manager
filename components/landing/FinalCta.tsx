import { Button } from "@heroui/react";

export function FinalCta() {
  return (
    <section className="py-24 bg-zinc-900 text-white text-center">
      <div className="max-w-4xl mx-auto px-6">
        <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-8">
          Ready to Supercharge Your Workflow?
        </h2>
        <p className="text-xl text-zinc-400 mb-10 max-w-2xl mx-auto">
          Join thousands of other businesses that have completely transformed how they work with our platform.
        </p>
        <Button size="lg" className="bg-green-500 text-white font-bold px-10 py-8 text-lg rounded-full hover:bg-green-600 shadow-lg shadow-green-500/20">
          Start Your Free Trial
        </Button>
      </div>
    </section>
  );
}
