import { Button, Card, CardContent } from "@heroui/react";
import { PlayCircle, ArrowRight } from "lucide-react";

export function Hero() {
  return (
    <section className="relative px-6 py-20 lg:px-8 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
      <div className="flex flex-col gap-8">
        <div className="relative">
          <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-black leading-tight">
            We're here to Increase your Productivity
          </h1>
          {/* Curved green underline representation */}
          <svg className="absolute w-64 h-6 text-green-500 -bottom-4 left-0" viewBox="0 0 200 20" preserveAspectRatio="none">
            <path d="M0,10 Q100,20 200,5" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
          </svg>
        </div>

        <p className="text-lg text-zinc-500 max-w-xl font-normal leading-relaxed mt-4">
          Let's make your work more organize and easily using the Taskio Dashboard with many of the latest features in managing work every day.
        </p>

        <div className="flex flex-row items-center gap-4">
          <Button className="bg-green-500 text-white rounded-full px-8 py-6 font-semibold shadow-lg shadow-green-500/30"
          >
            Try free trial
            <ArrowRight size={18} />
          </Button>
          <Button className="rounded-full px-6 py-6 font-semibold text-zinc-700 hover:bg-zinc-100"
          >
            <PlayCircle size={24} className="text-zinc-900" />
            View Demo
          </Button>
        </div>
      </div>

      <div className="relative w-full h-[500px] bg-zinc-50 rounded-3xl overflow-hidden flex items-center justify-center border border-zinc-100 shadow-xl">
        {/* Placeholder for Main Graphic */}
        <div className="absolute inset-0 bg-gradient-to-tr from-green-50 to-emerald-50 opacity-50" />

        {/* Floating payment cards */}
        <Card className="absolute top-10 right-10 w-48 shadow-lg border-none bg-white">
          <CardContent className="flex flex-row items-center gap-3 p-4">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
              $
            </div>
            <div>
              <p className="text-xs text-zinc-500 font-medium">Total Income</p>
              <p className="text-sm font-bold text-zinc-900">$14,500</p>
            </div>
          </CardContent>
        </Card>

        <Card className="absolute bottom-20 left-5 w-52 shadow-lg border-none bg-white">
          <CardContent className="p-4">
            <p className="text-xs text-zinc-500 font-medium">Recent Transfer</p>
            <div className="flex items-center gap-2 mt-2">
              <div className="w-8 h-8 rounded-full bg-zinc-200" />
              <p className="text-sm font-bold text-zinc-900">Amanda</p>
              <p className="text-sm font-semibold text-green-500 ml-auto">+$450</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="col-span-1 lg:col-span-2 pt-10">
        <p className="text-center text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-8">
          More than 25,000 teams use Biccas
        </p>
        <div className="flex flex-wrap justify-center gap-12 opacity-50 grayscale items-center">
          <span className="text-xl font-bold font-serif text-zinc-800">Unsplash</span>
          <span className="text-xl font-bold font-sans text-zinc-800">Notion</span>
          <span className="text-xl font-bold font-mono text-zinc-800">INTERCOM</span>
          <span className="text-xl font-bold font-sans tracking-tight text-zinc-800">descript</span>
          <span className="text-xl font-bold font-sans italic text-zinc-800">grammarly</span>
        </div>
      </div>
    </section>
  );
}
