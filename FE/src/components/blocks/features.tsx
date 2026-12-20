import Link from "next/link";

import { ArrowRight, CheckCircle2, Circle, CircleDashed } from "lucide-react";

const stages = [
  {
    title: "Up next",
    icon: CircleDashed,
    tone: "text-slate-400",
    example: "Plan the next steps",
    subtitle: "Create project plan",
  },
  {
    title: "In progress",
    icon: Circle,
    tone: "text-amber-500",
    example: "Work on the project",
    subtitle: "Implement features",
  },
  {
    title: "Done",
    icon: CheckCircle2,
    tone: "text-emerald-500",
    example: "Share the result",
    subtitle: "Deploy to production",
  },
];

export const Features = () => (
  <section id="feature-modern-teams" className="container pb-28 lg:pb-32">
    <div className="grid items-end gap-4 md:grid-cols-2">
      <div>
        <p className="text-primary mb-4 text-xs font-semibold tracking-[.18em] uppercase">
          A clearer workflow
        </p>
        <h2 className="text-3xl tracking-tight md:text-4xl lg:text-5xl">
          See where work stands.
        </h2>
      </div>
      <p className="text-muted-foreground max-w-lg">
        Keep your cards on a simple board. Move them between three stages as
        work progresses, or update a card from its detail view.
      </p>
    </div>
    <div className="bg-background mt-10 rounded-2xl border p-4 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <span className="text-sm font-semibold">Board view</span>
        <span className="text-muted-foreground text-xs">Example board</span>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {stages.map(({ title, icon: Icon, tone, example, subtitle }) => (
          <div key={title} className="bg-muted/60 min-h-36 rounded-xl p-3">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <Icon className={`size-4 ${tone}`} />
              {title}
              <span className="text-muted-foreground text-xs font-normal">
                1
              </span>
            </div>
            <div className="bg-background rounded-lg border p-4 text-sm font-medium shadow-sm">
              {example}
              <p className="text-muted-foreground mt-3 text-xs font-normal">
                {subtitle}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
    <Link
      href="/app/organizations"
      className="text-primary mt-5 inline-flex items-center gap-2 text-sm font-semibold hover:underline"
    >
      Go to your workspace <ArrowRight className="size-4" />
    </Link>
  </section>
);
