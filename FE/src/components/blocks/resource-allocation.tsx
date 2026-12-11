import Link from "next/link";

import {
  ArrowRight,
  Building2,
  LayoutGrid,
  Search,
  Users,
  Workflow,
} from "lucide-react";

const capabilities = [
  {
    icon: Building2,
    title: "Organize your workspace",
    description:
      "Create an organization to bring your team's boards and members together.",
  },
  {
    icon: LayoutGrid,
    title: "Create project boards",
    description:
      "Give each project its own board and keep related work in one place.",
  },
  {
    icon: Workflow,
    title: "Move work forward",
    description:
      "Create cards with descriptions and move them from up next to in progress to done.",
  },
  {
    icon: Search,
    title: "Find the right card",
    description:
      "Search your board by card title or description and open a card to see its details.",
  },
  {
    icon: Users,
    title: "Bring your team",
    description:
      "Add existing users to your organization by username and share access to its boards.",
  },
];

export const ResourceAllocation = () => (
  <section id="resource-allocation" className="container pb-28 lg:pb-32">
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-primary mb-4 text-xs font-semibold tracking-[.18em] uppercase">
        Ready to use
      </p>
      <h2 className="text-3xl tracking-tight sm:text-4xl md:text-5xl">
        The essentials for your team's work
      </h2>
      <p className="text-muted-foreground mt-4">
        A simple set of tools to organize projects and see what needs attention.
      </p>
    </div>
    <div className="mt-10 grid gap-4 md:grid-cols-2 lg:mt-16 lg:grid-cols-3">
      {capabilities.map(({ icon: Icon, title, description }) => (
        <div
          key={title}
          className="bg-background rounded-2xl border p-6 shadow-sm"
        >
          <div className="bg-primary/10 text-primary mb-6 flex size-11 items-center justify-center rounded-xl">
            <Icon className="size-5" />
          </div>
          <h3 className="font-semibold">{title}</h3>
          <p className="text-muted-foreground mt-2 text-sm leading-6">
            {description}
          </p>
        </div>
      ))}
      <div className="bg-primary text-primary-foreground flex flex-col justify-between rounded-2xl p-6">
        <div>
          <h3 className="text-xl font-semibold">Ready to get started?</h3>
          <p className="mt-2 text-sm leading-6 opacity-80">
            Create your workspace and start organizing your first project.
          </p>
        </div>
        <Link
          href="/app/organizations"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold hover:underline"
        >
          Open workspace <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  </section>
);
