import Link from "next/link";

import { ArrowUpRight, CircleHelp, Github, LayoutGrid } from "lucide-react";

export default function Contact() {
  return (
    <section className="container max-w-5xl pt-24 pb-20 lg:pt-36 lg:pb-28">
      <div className="max-w-2xl">
        <p className="text-primary mb-5 text-xs font-semibold tracking-[.18em] uppercase">
          Contact & support
        </p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          How can we help?
        </h1>
        <p className="text-muted-foreground mt-5 text-lg leading-8">
          Found a bug or have an idea for Flow Board? Let us know through the
          project’s GitHub issues.
        </p>
      </div>
      <div className="mt-12 grid gap-4 md:grid-cols-2">
        <div className="bg-background rounded-2xl border p-7 shadow-sm">
          <div className="bg-primary/10 text-primary flex size-11 items-center justify-center rounded-xl">
            <Github className="size-5" />
          </div>
          <h2 className="mt-6 text-xl font-semibold">Report an issue</h2>
          <p className="text-muted-foreground mt-2 text-sm leading-6">
            Share a bug report or suggest an improvement. GitHub requires an
            account to create an issue. Issues are public, so please don’t
            include passwords or private information.
          </p>
          <a
            href="https://github.com/Tirth678/flow-board/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary mt-6 inline-flex items-center gap-2 text-sm font-semibold hover:underline"
          >
            Open GitHub issues <ArrowUpRight className="size-4" />
          </a>
        </div>
        <div className="bg-background rounded-2xl border p-7 shadow-sm">
          <div className="bg-primary/10 text-primary flex size-11 items-center justify-center rounded-xl">
            <CircleHelp className="size-5" />
          </div>
          <h2 className="mt-6 text-xl font-semibold">Looking for answers?</h2>
          <p className="text-muted-foreground mt-2 text-sm leading-6">
            Find help with getting started, adding team members, and using your
            boards.
          </p>
          <Link
            href="/faq"
            className="text-primary mt-6 inline-flex items-center gap-2 text-sm font-semibold hover:underline"
          >
            Browse the FAQ <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>
      <div className="bg-background/70 text-muted-foreground mt-5 flex items-start gap-3 rounded-xl border p-5 text-sm leading-6">
        <LayoutGrid className="text-primary mt-0.5 size-4 shrink-0" />
        <p>
          Ready to get back to work?{" "}
          <Link
            href="/app/organizations"
            className="text-primary font-semibold hover:underline"
          >
            Open your workspace
          </Link>{" "}
          to find your organizations and boards.
        </p>
      </div>
    </section>
  );
}
