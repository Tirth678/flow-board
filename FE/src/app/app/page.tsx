import Link from "next/link";

import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Layers3,
  Plus,
  Sparkles,
  Users,
} from "lucide-react";

export default function AppHome() {
  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-[.16em] text-[#898d9c] uppercase">
            Your workspace
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            Welcome to Flow Board <span className="text-[#7367e8]">✳</span>
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            A little clarity for everything you're working on.
          </p>
        </div>
        <Link
          href="/app/organizations"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#6558e8] px-4 text-sm font-semibold text-white shadow-sm hover:bg-[#5548d4]"
        >
          <Plus className="size-4" /> Open workspace
        </Link>
      </div>
      <section className="relative overflow-hidden rounded-2xl bg-[#29234d] p-7 text-white sm:p-9">
        <div className="relative z-10 max-w-xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#d4ceff] uppercase">
            <Sparkles className="size-3" /> Your work, in flow
          </div>
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Good work starts with a clear plan.
          </h2>
          <p className="mt-3 max-w-lg text-sm leading-6 text-[#c3bedb]">
            Organize your projects, bring your team together, and move work
            forward—one card at a time.
          </p>
          <Link
            href="/app/organizations"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white"
          >
            Go to your organizations <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="pointer-events-none absolute -top-32 -right-10 size-80 rounded-full border-[48px] border-[#6155a7]/25" />
        <div className="pointer-events-none absolute right-32 -bottom-40 size-72 rounded-full border-[42px] border-[#8b7ce1]/20" />
      </section>
      <div className="mt-10 mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Get started</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Everything you need to get your workspace moving.
          </p>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            icon: Building2,
            title: "Create your organization",
            text: "Give your team a shared place to work.",
            num: "01",
            color: "bg-violet-50 text-violet-600",
          },
          {
            icon: Layers3,
            title: "Set up a board",
            text: "Make a home for your next project.",
            num: "02",
            color: "bg-blue-50 text-blue-600",
          },
          {
            icon: Users,
            title: "Bring your team",
            text: "Invite teammates and work together.",
            num: "03",
            color: "bg-orange-50 text-orange-600",
          },
        ].map(({ icon: Icon, title, text, num, color }) => (
          <Link
            href="/app/organizations"
            key={num}
            className="group dark:border-border dark:bg-card rounded-xl border border-[#e9eaf0] bg-white p-5 transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <div
                className={`flex size-10 items-center justify-center rounded-xl ${color}`}
              >
                <Icon className="size-5" />
              </div>
              <span className="text-xs font-semibold text-[#b4b6c1]">
                {num}
              </span>
            </div>
            <h3 className="mt-5 text-sm font-semibold">{title}</h3>
            <p className="text-muted-foreground mt-1.5 text-sm">{text}</p>
            <div className="mt-5 flex items-center gap-1 text-xs font-semibold text-[#6558e8]">
              Get started{" "}
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </Link>
        ))}
      </div>
      <div className="text-muted-foreground dark:border-border dark:bg-card mt-8 flex items-center gap-3 rounded-xl border border-[#e9eaf0] bg-white p-4 text-sm">
        <CheckCircle2 className="size-5 text-[#73b99b]" />
        <span>
          Ready when you are. Head to your workspace to see your boards.
        </span>
      </div>
    </div>
  );
}
