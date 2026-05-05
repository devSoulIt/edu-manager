import { Button, Card, CardContent, CardHeader, CardFooter, Separator } from "@heroui/react";
import { CheckCircle2 } from "lucide-react";

export function Pricing() {
  const plans = [
    {
      name: "Basic",
      price: "$0",
      description: "Perfect for individuals getting started.",
      highlighted: false,
      features: [
        "Up to 3 projects",
        "Basic analytics",
        "24-hour support response time",
        "Community access",
        "Standard integrations"
      ]
    },
    {
      name: "Pro",
      price: "$15",
      description: "Ideal for small teams and professionals.",
      highlighted: true,
      features: [
        "Unlimited projects",
        "Advanced analytics dashboard",
        "1-hour support response time",
        "Custom branding",
        "Premium integrations"
      ]
    },
    {
      name: "Enterprise",
      price: "$49",
      description: "For large organizations with complex needs.",
      highlighted: false,
      features: [
        "Everything in Pro",
        "Dedicated account manager",
        "Custom contracts & SLA",
        "On-premise deployment option",
        "SSO & advanced security"
      ]
    }
  ];

  return (
    <section className="py-24 bg-zinc-50">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-zinc-900">Simple, Transparent Pricing</h2>
          <p className="mt-4 text-lg text-zinc-500">Choose the plan that fits your needs.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          {plans.map((plan, idx) => (
            <Card
              key={idx}
              className={`p-4 border-none ${plan.highlighted ? 'bg-green-500 text-white shadow-2xl scale-105 z-10' : 'bg-white shadow-sm'}`}

            >
              <CardHeader className="flex-col items-start px-4 pt-4">
                <h3 className={`text-xl font-bold ${plan.highlighted ? 'text-white' : 'text-zinc-900'}`}>{plan.name}</h3>
                <p className={`text-sm mt-2 ${plan.highlighted ? 'text-green-100' : 'text-zinc-500'}`}>{plan.description}</p>
                <div className="mt-6 flex items-baseline gap-x-2">
                  <span className="text-5xl font-bold tracking-tight">{plan.price}</span>
                  <span className={`text-sm font-semibold ${plan.highlighted ? 'text-green-100' : 'text-zinc-500'}`}>/month</span>
                </div>
              </CardHeader>

              <Separator className={`my-6 ${plan.highlighted ? 'bg-green-400' : 'bg-zinc-100'}`} />

              <CardContent className="px-4 py-0">
                <ul className="flex flex-col gap-4">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex gap-3 items-center text-sm">
                      <CheckCircle2 className={`w-5 h-5 flex-shrink-0 ${plan.highlighted ? 'text-white' : 'text-green-500'}`} />
                      <span className={plan.highlighted ? 'text-green-50' : 'text-zinc-700'}>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter className="px-4 pb-4 pt-8">
                <Button
                  fullWidth
                  size="lg"
                  className={plan.highlighted ? 'bg-white text-green-600 font-bold' : 'bg-green-50 text-green-600 font-semibold hover:bg-green-100'}
                >
                  Get Started
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
