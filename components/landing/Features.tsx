import { Card, CardContent } from "@heroui/react";
import { Activity, Layout, Zap } from "lucide-react";

export function Features() {
  const features = [
    {
      title: "Clean Design",
      description: "Our interface is carefully crafted for maximum usability and aesthetic appeal.",
      icon: <Layout className="w-6 h-6 text-green-500" />
    },
    {
      title: "Fast Performance",
      description: "Optimized for speed so you can work without frustrating delays or lag.",
      icon: <Zap className="w-6 h-6 text-green-500" />
    },
    {
      title: "Real-time Tracking",
      description: "Monitor your progress and metrics in real-time with our advanced dashboards.",
      icon: <Activity className="w-6 h-6 text-green-500" />
    }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Our Features You Can Get</h2>
          <p className="mt-4 text-lg text-zinc-500">We offer a variety of interesting features that you can help increase your productivity.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, idx) => (
            <Card key={idx} className="border border-zinc-100 shadow-sm hover:shadow-md transition-shadow bg-white">
              <CardContent className="p-8 gap-4 flex flex-col items-start">
                <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-zinc-900">{feature.title}</h3>
                <p className="text-zinc-500 leading-relaxed">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
