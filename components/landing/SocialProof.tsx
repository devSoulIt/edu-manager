import { Card, CardContent, CardHeader, Avatar } from "@heroui/react";
import { Star } from "lucide-react";

export function SocialProof() {
  const reviews = [
    {
      name: "Sarah Jenkins",
      title: "Product Manager",
      text: "Biccas has completely transformed how our team manages projects. The intuitive interface and powerful features are unmatched.",
      avatar: "https://i.pravatar.cc/150?u=1"
    },
    {
      name: "David Chen",
      title: "CTO at TechFlow",
      text: "The performance and ease of use made the switch a no-brainer. We've seen a 40% increase in productivity across departments.",
      avatar: "https://i.pravatar.cc/150?u=2"
    },
    {
      name: "Emily Rodriguez",
      title: "Freelance Designer",
      text: "I love the clean aesthetic. It doesn't just work well, it looks beautiful doing it. Highly recommended for creative professionals.",
      avatar: "https://i.pravatar.cc/150?u=3"
    }
  ];

  return (
    <section className="py-24 bg-zinc-50">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-zinc-900">Loved by Teams Worldwide</h2>
          <p className="mt-4 text-lg text-zinc-500">Don't just take our word for it. See what our users have to say.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {reviews.map((review, idx) => (
            <Card key={idx} className="border-none bg-white p-2" shadow="sm">
              <CardHeader className="flex gap-4 pb-0">
                <Avatar src={review.avatar} size="md" />
                <div className="flex flex-col">
                  <p className="text-md font-semibold text-zinc-900">{review.name}</p>
                  <p className="text-sm text-zinc-500">{review.title}</p>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="flex gap-1 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-zinc-600 leading-relaxed">"{review.text}"</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
