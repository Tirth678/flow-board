import {
  ArrowRight,
  Blend,
  ChartNoAxesColumn,
  CircleDot,
  Search,
} from "lucide-react";

import { DashedLine } from "@/components/dashed-line";
import { Button } from "@/components/ui/button";

const features = [
  {
    title: "Kanban Boards",
    description: "Visualize your team's work with drag-and-drop boards.",
    icon: CircleDot,
  },
  {
    title: "Team Workspaces",
    description: "Collaborate across teams with shared boards and cards.",
    icon: Blend,
  },
  {
    title: "Card search",
    description: "Find cards on your board by title or description.",
    icon: Search,
  },
  {
    title: "Progress Tracking",
    description: "See how many cards are completed on your board.",
    icon: ChartNoAxesColumn,
  },
];

export const Hero = () => {
  return (
    <section className="py-28 lg:py-32 lg:pt-44">
      <div className="container flex flex-col justify-between gap-8 md:gap-14 lg:flex-row lg:gap-20">
        {/* Left side - Main content */}
        <div className="flex-1">
          <div className="bg-muted text-muted-foreground mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium">
            <span className="size-2 rounded-full bg-yellow-400" />
            Currently in Beta — expect rough edges
          </div>
          <h1 className="text-foreground max-w-160 text-3xl tracking-tight md:text-4xl lg:text-5xl xl:whitespace-nowrap">
            Your team's work, all in one board.
          </h1>

          <p className="text-muted-foreground text-1xl mt-5 md:text-3xl">
            Flow Board is a lightweight, easy-to-use task management app for
            teams. Organize work with boards, lists, and cards.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4 lg:flex-nowrap">
            <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90">
              <a href="/signup">Get Started Free</a>
            </Button>
            <Button
              variant="outline"
              className="h-auto gap-2 shadow-md"
              asChild
            >
              <a href="/login">
                Sign in
                <ArrowRight className="stroke-3" />
              </a>
            </Button>
          </div>
        </div>

        {/* Right side - Features */}
        <div className="relative flex flex-1 flex-col justify-center space-y-5 max-lg:pt-10 lg:pl-10">
          <DashedLine
            orientation="vertical"
            className="absolute top-0 left-0 max-lg:hidden"
          />
          <DashedLine
            orientation="horizontal"
            className="absolute top-0 lg:hidden"
          />
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="flex gap-2.5 lg:gap-5">
                <Icon className="text-foreground mt-1 size-4 shrink-0 lg:size-5" />
                <div>
                  <h2 className="font-text text-foreground font-semibold">
                    {feature.title}
                  </h2>
                  <p className="text-muted-foreground max-w-76 text-sm">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
