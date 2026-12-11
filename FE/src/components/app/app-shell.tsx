"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  Boxes,
  Building2,
  LayoutDashboard,
  LogOut,
  PanelLeft,
  Sparkles,
} from "lucide-react";

import { ThemeToggle } from "@/components/theme-toggle";
import { flowApi } from "@/lib/api";
import { cn } from "@/lib/utils";

const items = [
  { href: "/app", label: "Overview", icon: LayoutDashboard },
  { href: "/app/organizations", label: "Organizations", icon: Building2 },
];
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const logout = async () => {
    await flowApi.logout();
    router.push("/login");
  };
  return (
    <div className="dark:bg-background dark:text-foreground min-h-screen bg-[#f8f9fc] text-[#202331]">
      <aside className="dark:border-border dark:bg-card fixed inset-y-0 left-0 z-40 hidden w-[244px] flex-col border-r border-[#eaecf1] bg-white px-4 lg:flex">
        <Link
          href="/app"
          className="flex h-[72px] items-center gap-2.5 px-2 font-bold tracking-tight"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-[#6558e8] text-white">
            <Boxes className="size-5" />
          </span>
          <span className="text-lg">
            flowboard<span className="text-[#6558e8]">.</span>
          </span>
        </Link>
        <div className="dark:border-border mt-5 rounded-xl border border-[#e9eaf0] p-3">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-[#eeeafe] font-bold text-[#6658df]">
              W
            </div>
            <div>
              <div className="text-sm font-semibold">Workspace</div>
              <div className="text-muted-foreground text-xs">
                Your team's space
              </div>
            </div>
          </div>
        </div>
        <div className="mt-9 px-3 text-[10px] font-bold tracking-[.16em] text-[#9a9dab] uppercase">
          Workspace
        </div>
        <nav className="mt-3 space-y-1">
          {items.map(({ href, label, icon: Icon }) => {
            const active =
              href === "/app" ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-[#777b8c] transition-colors hover:bg-[#f6f5ff] hover:text-[#6558e8]",
                  active && "bg-[#f0eeff] text-[#6253dc]",
                )}
              >
                <Icon className="size-[18px]" />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto mb-5">
          <div className="dark:bg-muted mb-4 rounded-xl bg-[#f4f2ff] p-4">
            <Sparkles className="mb-3 size-4 text-[#7164e8]" />
            <p className="text-sm font-semibold">Make space for focus</p>
            <p className="text-muted-foreground mt-1 text-xs leading-5">
              Bring your team's work together, one board at a time.
            </p>
          </div>
          <button
            onClick={logout}
            className="text-muted-foreground hover:bg-muted flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm"
          >
            <LogOut className="size-4" /> Log out
          </button>
        </div>
      </aside>
      <div className="lg:pl-[244px]">
        <header className="dark:border-border dark:bg-card/95 sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[#eaecf1] bg-white/95 px-5 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3 text-sm">
            <PanelLeft className="hidden size-4 text-[#a2a5b2] lg:block" />
            <Link href="/app" className="font-semibold lg:hidden">
              flowboard<span className="text-[#6558e8]">.</span>
            </Link>
            <span className="text-muted-foreground hidden lg:inline">
              Workspace
            </span>
            <span className="hidden text-[#d4d5dd] lg:inline">/</span>
            <span className="hidden font-medium lg:inline">
              {pathname === "/app" ? "Overview" : "Organizations"}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <span className="flex size-8 items-center justify-center rounded-full bg-[#eeeafe] text-xs font-bold text-[#6558e8]">
              W
            </span>
          </div>
        </header>
        <nav className="dark:bg-card flex gap-2 border-b bg-white px-4 py-2 lg:hidden">
          {items.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "text-muted-foreground rounded-lg px-3 py-2 text-sm",
                (href === "/app"
                  ? pathname === href
                  : pathname.startsWith(href)) && "bg-[#f0eeff] text-[#6253dc]",
              )}
            >
              {label}
            </Link>
          ))}
          <button
            onClick={logout}
            className="text-muted-foreground ml-auto px-3 text-sm"
          >
            Log out
          </button>
        </nav>
        <main className="px-5 py-8 sm:px-8 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
