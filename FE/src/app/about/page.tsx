import Link from "next/link";

import { ArrowRight, Building2, Layers3, ListChecks } from "lucide-react";

import { Background } from "@/components/background";
import { Button } from "@/components/ui/button";

const principles = [
  {
    icon: Building2,
    title: "A place for your team",
    description:
      "Create an organization and bring your team’s work into a shared workspace.",
  },
  {
    icon: Layers3,
    title: "A board for every project",
    description:
      "Keep related cards together on boards, with descriptions for the context that matters.",
  },
  {
    icon: ListChecks,
    title: "A clear way forward",
    description:
      "Move cards through three simple stages and see what has been completed.",
  },
];

export default function AboutPage() {
  return (
    <Background>
      <main className="container max-w-6xl pt-24 pb-20 lg:pt-36 lg:pb-28">
        <div className="max-w-3xl">
          <p className="text-primary mb-5 text-xs font-semibold tracking-[.18em] uppercase">
            About Flow Board
          </p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
            A little more clarity for the work ahead.
          </h1>
          <p className="text-muted-foreground mt-6 max-w-2xl text-lg leading-8">
            Flow Board is a lightweight workspace for organizing team projects.
            Bring your work together, see its status, and take the next step
            with confidence.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/signup">
                Get started <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/#feature-modern-teams">Explore features</Link>
            </Button>
          </div>
        </div>
        <div className="mt-20 grid gap-5 md:grid-cols-3">
          {principles.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="bg-background rounded-2xl border p-6 shadow-sm"
            >
              <div className="bg-primary/10 text-primary mb-6 flex size-11 items-center justify-center rounded-xl">
                <Icon className="size-5" />
              </div>
              <h2 className="text-lg font-semibold">{title}</h2>
              <p className="text-muted-foreground mt-2 text-sm leading-6">
                {description}
              </p>
            </div>
          ))}
        </div>
        <div className="bg-background mt-8 rounded-2xl border p-7 sm:p-10">
          <p className="text-primary text-xs font-semibold tracking-[.18em] uppercase">
            Built around the essentials
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight">
            Start simple. Keep moving.
          </h2>
          <p className="text-muted-foreground mt-3 max-w-2xl leading-7">
            Flow Board is currently in beta. Today you can create organizations
            and boards, add members, and manage cards through up next, in
            progress, and done. We’re keeping the focus on the tools available
            to you now.
          </p>
          <Link
            href="/faq"
            className="text-primary mt-5 inline-flex items-center gap-2 text-sm font-semibold hover:underline"
          >
            Read the FAQ <ArrowRight className="size-4" />
          </Link>
        </div>
      </main>
    </Background>
  );
}
