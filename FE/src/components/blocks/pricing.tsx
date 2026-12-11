import Link from "next/link";

import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Pricing = ({ className }: { className?: string }) => (
  <section className={cn("py-28 lg:py-32", className)}>
    <div className="container max-w-xl text-center">
      <p className="text-primary mb-4 text-xs font-semibold tracking-[.18em] uppercase">
        Get started
      </p>
      <h2 className="text-3xl tracking-tight md:text-5xl">
        Start organizing with Flow Board
      </h2>
      <p className="text-muted-foreground mt-4">
        Create an account and use the features available in the current beta.
      </p>
      <div className="bg-background mt-8 rounded-2xl border p-8 text-left shadow-sm">
        <h3 className="text-xl font-semibold">What's available</h3>
        <ul className="text-muted-foreground mt-5 space-y-3 text-sm">
          {[
            "Organizations and members",
            "Project boards and cards",
            "Three workflow stages",
            "Board search and card details",
          ].map((feature) => (
            <li key={feature} className="flex items-center gap-3">
              <Check className="text-primary size-4 shrink-0" />
              {feature}
            </li>
          ))}
        </ul>
        <Button asChild className="mt-8 w-full">
          <Link href="/signup">Create an account</Link>
        </Button>
      </div>
    </div>
  </section>
);
