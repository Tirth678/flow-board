"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  Bell,
  Calculator,
  CheckCircle2,
  ChevronsUpDown,
  ClipboardList,
  Clock,
  Download,
  FilePlus2,
  FileSignature,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Menu,
  Moon,
  PenLine,
  Plus,
  Receipt,
  Search,
  Send,
  Sun,
  TrendingDown,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
  X,
} from "lucide-react";

function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export type HeroThemeMode = "auto" | "light" | "dark";

export interface NavItem {
  label: string;
  href?: string;
}

export interface PartnerLogo {
  name: string;
  style: "serif" | "caps" | "mono" | "italic" | "bold" | "geometric";
}

export interface SkylineFreelanceHeroProps {
  brandName?: string;
  headlineLine1?: string;
  headlineLine2?: string;
  subheadline?: string;
  primaryCtaLabel?: string;
  secondaryCtaLabel?: string;
  navItems?: NavItem[];
  dashboardImageUrl?: string;
  dashboardImageAlt?: string;
  skyImageUrl?: string;
  trustedByText?: string;
  partners?: PartnerLogo[];
  tiltAngle?: number;
  theme?: HeroThemeMode;
  onPrimaryCtaClick?: () => void;
  onSecondaryCtaClick?: () => void;
  onThemeToggle?: () => void;
  onTrialSubmit?: (email: string) => void;
  className?: string;
}

const DEFAULT_NAV_ITEMS: NavItem[] = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#flow" },
  { label: "Pricing", href: "/pricing" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

const DEFAULT_PARTNERS: PartnerLogo[] = [
  { name: "Nordvik", style: "bold" },
  { name: "SOLVANE", style: "caps" },
  { name: "MARLOWE", style: "mono" },
  { name: "luminous", style: "serif" },
  { name: "Kestrel", style: "italic" },
  { name: "Aurelia", style: "geometric" },
];

const DEFAULT_SKY_IMAGE =
  "https://cdn.21st.dev/assets/mirror/59/59fd4f635cf48b4a9f4997f5ec73cf14f851954e44f2cdfd673818c98288c9ae.jpg";

const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const SCROLL_SCRUB_DISTANCE = 360;

function BrandMark({ className }: { className?: string }) {
  return (
    <img
      src="/flow-board-mark.png"
      alt=""
      aria-hidden="true"
      width={22}
      height={22}
      className={cn("flow-brand-mark h-[22px] w-[22px] shrink-0 object-contain", className)}
    />
  );
}

function VolumetricCloudBank({
  side,
  fillClass,
  highlightClass,
  shadeClass,
  uid,
}: {
  side: "left" | "right";
  fillClass: string;
  highlightClass: string;
  shadeClass: string;
  uid: string;
}) {
  const blurId = `cloud-blur-${side}-${uid}`;
  const isRight = side === "right";

  return (
    <svg
      viewBox="0 0 560 320"
      fill="none"
      aria-hidden="true"
      className={cn(
        "h-full w-full select-none",
        isRight && "-scale-x-100"
      )}
    >
      <defs>
        <filter id={blurId} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
      </defs>
      {/* Soft Underside Atmospheric Shadow */}
      <g filter={`url(#${blurId})`} className={shadeClass}>
        <ellipse cx="165" cy="236" rx="185" ry="42" />
        <ellipse cx="320" cy="244" rx="165" ry="34" />
      </g>
      {/* Main Sweeping Cumulus Bank */}
      <g filter={`url(#${blurId})`} className={fillClass}>
        <ellipse cx="85" cy="182" rx="125" ry="58" />
        <ellipse cx="190" cy="158" rx="140" ry="64" />
        <ellipse cx="305" cy="186" rx="130" ry="52" />
        <ellipse cx="410" cy="214" rx="115" ry="40" />
        <ellipse cx="230" cy="212" rx="235" ry="46" />
      </g>
      {/* Sunlit Pure White Upper Rim Highlights */}
      <g filter={`url(#${blurId})`} className={highlightClass}>
        <ellipse cx="178" cy="134" rx="92" ry="38" />
        <ellipse cx="282" cy="162" rx="84" ry="32" />
        <ellipse cx="90" cy="158" rx="78" ry="32" />
      </g>
    </svg>
  );
}

function PartnerWordmark({
  partner,
  monoBadgeTextClass,
}: {
  partner: PartnerLogo;
  monoBadgeTextClass: string;
}) {
  switch (partner.style) {
    case "caps":
      return (
        <span className="inline-flex items-center text-[18px] font-extrabold tracking-[-0.015em] uppercase sm:text-[19.5px]">
          {partner.name}
        </span>
      );
    case "mono":
      return (
        <span className="inline-flex items-center gap-2 text-[15.5px] font-medium tracking-[0.06em] uppercase sm:text-[16.5px]">
          <span className="inline-flex h-[24px] w-[24px] items-center justify-center rounded-[5px] bg-current text-[13px] font-bold leading-none">
            <span className={monoBadgeTextClass}>M</span>
          </span>
          {partner.name}
        </span>
      );
    case "serif":
      return (
        <span className="inline-flex items-center gap-2 text-[19px] font-semibold tracking-[-0.03em] sm:text-[20.5px]">
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 3.2c.65 3.6 3.2 6.15 6.8 6.8-3.6.65-6.15 3.2-6.8 6.8-.65-3.6-3.2-6.15-6.8-6.8 3.6-.65 6.15-3.2 6.8-6.8z"
              fill="currentColor"
            />
          </svg>
          {partner.name}
        </span>
      );
    case "italic":
      return (
        <span className="inline-flex items-center font-serif text-[22px] font-semibold italic tracking-[-0.02em] sm:text-[24px]">
          {partner.name}
        </span>
      );
    case "geometric":
      return (
        <span className="inline-flex items-center gap-2 text-[18px] font-bold tracking-[-0.02em] sm:text-[19px]">
          <svg
            width="19"
            height="19"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="10"
              y="1.5"
              width="12"
              height="12"
              rx="2.5"
              transform="rotate(45 10 1.5)"
              fill="currentColor"
            />
            <circle cx="10" cy="10" r="2.5" className={cn("fill-current", monoBadgeTextClass)} />
          </svg>
          {partner.name}
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-2 text-[18.5px] font-semibold tracking-[-0.025em] sm:text-[19.5px]">
          <svg
            width="24"
            height="16"
            viewBox="0 0 24 16"
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="1"
              y="1.5"
              width="22"
              height="13"
              rx="6.5"
              fill="currentColor"
            />
            <circle
              cx="7.5"
              cy="8"
              r="4"
              className={cn("fill-current", monoBadgeTextClass)}
            />
          </svg>
          {partner.name}
        </span>
      );
  }
}

interface DashboardMetric {
  label: string;
  value: string;
  delta: string;
  positive: boolean;
}

interface EarningBarPoint {
  label: string;
  billable: number;
  nonBillable: number;
}

const DASHBOARD_METRICS: Record<"month" | "quarter", DashboardMetric[]> = {
  month: [
    { label: "Active boards", value: "08", delta: "+16.4%", positive: true },
    { label: "Open cards", value: "24", delta: "-4.8%", positive: false },
    { label: "Tasks completed", value: "42", delta: "+12.8%", positive: true },
    { label: "Team members", value: "06", delta: "+3.2%", positive: true },
  ],
  quarter: [
    { label: "Active boards", value: "12", delta: "+22.1%", positive: true },
    { label: "Open cards", value: "38", delta: "+8.4%", positive: true },
    { label: "Tasks completed", value: "128", delta: "+18.2%", positive: true },
    { label: "Team members", value: "09", delta: "+6.5%", positive: true },
  ],
};

const DASHBOARD_EARNINGS: Record<"month" | "quarter", EarningBarPoint[]> = {
  month: [
    { label: "Jan", billable: 10, nonBillable: 4 },
    { label: "Feb", billable: 14, nonBillable: 5 },
    { label: "Mar", billable: 12, nonBillable: 6 },
    { label: "Apr", billable: 17, nonBillable: 8 },
    { label: "May", billable: 15, nonBillable: 7 },
    { label: "Jun", billable: 19, nonBillable: 9 },
    { label: "Jul", billable: 18, nonBillable: 8 },
    { label: "Aug", billable: 21, nonBillable: 10 },
  ],
  quarter: [
    { label: "Q1 '25", billable: 42, nonBillable: 19 },
    { label: "Q2 '25", billable: 53, nonBillable: 21 },
    { label: "Q3 '25", billable: 59, nonBillable: 26 },
    { label: "Q4 '25", billable: 64, nonBillable: 28 },
    { label: "Q1 '26", billable: 69, nonBillable: 31 },
    { label: "Q2 '26", billable: 74, nonBillable: 34 },
  ],
};

const DASHBOARD_PRIMARY_NAV = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, badge: "" },
  { id: "projects", label: "Projects", icon: FolderKanban, badge: "12" },
  { id: "activity", label: "Activity", icon: Clock, badge: "" },
] as const;

const DASHBOARD_TOOLS_NAV = [
  { id: "team", label: "Team", icon: Users, badge: "6" },
  { id: "templates", label: "Templates", icon: FileText, badge: "" },
  { id: "activity", label: "Activity", icon: ClipboardList, badge: "" },
] as const;

const DASHBOARD_QUICK_ACTIONS = [
  {
    id: "task",
    label: "Add a task",
    hint: "Task added to your board",
    icon: Plus,
  },
  {
    id: "board",
    label: "Create a board",
    hint: "A new project board is ready",
    icon: FolderKanban,
  },
  {
    id: "invite",
    label: "Invite a teammate",
    hint: "Invite link copied",
    icon: UserPlus,
  },
  {
    id: "form",
    label: "Add a form",
    hint: "A new workflow is ready",
    icon: ClipboardList,
  },
] as const;

function FlowBoardWorkspaceDashboard({
  brandName,
  theme,
}: {
  brandName: string;
  theme: HeroThemeMode;
}) {
  const [activeNavId, setActiveNavId] = useState<string>("overview");
  const [timeframe, setTimeframe] = useState<"month" | "quarter">("month");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(5);
  const [actionNotice, setActionNotice] = useState<string>("");

  const isAuto = theme === "auto";
  const isDark = theme === "dark";

  const d = useMemo(() => {
    if (isAuto) {
      return {
        shell: "bg-white text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50",
        sidebar:
          "bg-zinc-50/80 border-zinc-200/80 dark:bg-zinc-900/60 dark:border-zinc-800/80",
        topbar:
          "bg-white/90 border-zinc-200/80 dark:bg-zinc-950/90 dark:border-zinc-800/80",
        card: "bg-white border-zinc-200/85 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:bg-zinc-900/70 dark:border-zinc-800/90",
        cardSubtle:
          "bg-zinc-50/70 border-zinc-200/75 hover:bg-white hover:border-zinc-300/90 dark:bg-zinc-900/50 dark:border-zinc-800/80 dark:hover:bg-zinc-900 dark:hover:border-zinc-700",
        navActive:
          "bg-white text-zinc-950 border-zinc-200/90 shadow-[0_1px_2px_rgba(15,23,42,0.05)] dark:bg-zinc-800 dark:text-zinc-50 dark:border-zinc-700/80",
        navIdle:
          "text-zinc-600 border-transparent hover:bg-zinc-200/50 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800/60 dark:hover:text-zinc-100",
        heading: "text-zinc-950 dark:text-zinc-50",
        muted: "text-zinc-500 dark:text-zinc-400",
        subtleText: "text-zinc-400 dark:text-zinc-500",
        badge:
          "bg-zinc-100 text-zinc-700 border-zinc-200/80 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700",
        deltaPos:
          "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25",
        deltaNeg:
          "bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/25",
        searchPill:
          "bg-zinc-50 border-zinc-200/85 text-zinc-500 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-400",
        kbd: "bg-white border-zinc-200 text-zinc-500 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-400",
        ctaBtn:
          "bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white",
        toggleTrack:
          "bg-zinc-100 border-zinc-200/80 dark:bg-zinc-900 dark:border-zinc-800",
        toggleActive:
          "bg-white text-zinc-950 shadow-sm dark:bg-zinc-800 dark:text-zinc-50",
        toggleIdle:
          "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200",
        gridLine: "border-zinc-200/75 dark:border-zinc-800/80",
        barNonBillable:
          "bg-zinc-200/85 group-hover:bg-zinc-300 dark:bg-zinc-800 dark:group-hover:bg-zinc-700",
        tooltip:
          "bg-zinc-950 text-white border-zinc-800 shadow-lg dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-200",
        iconBox:
          "bg-white border-zinc-200/85 text-zinc-700 dark:bg-zinc-800/90 dark:border-zinc-700/80 dark:text-zinc-200",
        divider: "border-zinc-200/75 dark:border-zinc-800/80",
        avatar:
          "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950",
      };
    }
    if (isDark) {
      return {
        shell: "bg-zinc-950 text-zinc-50",
        sidebar: "bg-zinc-900/65 border-zinc-800/80",
        topbar: "bg-zinc-950/95 border-zinc-800/80",
        card: "bg-zinc-900/75 border-zinc-800/90 shadow-[0_1px_2px_rgba(0,0,0,0.35)]",
        cardSubtle:
          "bg-zinc-900/55 border-zinc-800/80 hover:bg-zinc-900 hover:border-zinc-700",
        navActive:
          "bg-zinc-800 text-zinc-50 border-zinc-700/80 shadow-sm",
        navIdle:
          "text-zinc-400 border-transparent hover:bg-zinc-800/60 hover:text-zinc-100",
        heading: "text-zinc-50",
        muted: "text-zinc-400",
        subtleText: "text-zinc-500",
        badge: "bg-zinc-800 text-zinc-300 border-zinc-700",
        deltaPos:
          "bg-emerald-500/15 text-emerald-300 border-emerald-500/25",
        deltaNeg: "bg-rose-500/15 text-rose-300 border-rose-500/25",
        searchPill: "bg-zinc-900 border-zinc-800 text-zinc-400",
        kbd: "bg-zinc-800 border-zinc-700 text-zinc-400",
        ctaBtn: "bg-zinc-100 text-zinc-950 hover:bg-white",
        toggleTrack: "bg-zinc-900 border-zinc-800",
        toggleActive: "bg-zinc-800 text-zinc-50 shadow-sm",
        toggleIdle: "text-zinc-400 hover:text-zinc-200",
        gridLine: "border-zinc-800/80",
        barNonBillable: "bg-zinc-800 group-hover:bg-zinc-700",
        tooltip: "bg-zinc-100 text-zinc-950 border-zinc-200 shadow-lg",
        iconBox: "bg-zinc-800/90 border-zinc-700/80 text-zinc-200",
        divider: "border-zinc-800/80",
        avatar: "bg-zinc-100 text-zinc-950",
      };
    }
    return {
      shell: "bg-white text-zinc-950",
      sidebar: "bg-[#fafafa] border-zinc-200/80",
      topbar: "bg-white border-zinc-200/80",
      card: "bg-white border-zinc-200/85 shadow-[0_1px_2px_rgba(15,23,42,0.04)]",
      cardSubtle:
        "bg-[#fafafa] border-zinc-200/80 hover:bg-white hover:border-zinc-300/90",
      navActive:
        "bg-white text-zinc-950 border-zinc-200/90 shadow-[0_1px_2px_rgba(15,23,42,0.05)]",
      navIdle:
        "text-zinc-600 border-transparent hover:bg-zinc-200/45 hover:text-zinc-950",
      heading: "text-zinc-950",
      muted: "text-zinc-500",
      subtleText: "text-zinc-400",
      badge: "bg-zinc-100 text-zinc-700 border-zinc-200/80",
      deltaPos: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
      deltaNeg: "bg-rose-50 text-rose-700 border-rose-200/80",
      searchPill: "bg-zinc-50 border-zinc-200/85 text-zinc-500",
      kbd: "bg-white border-zinc-200 text-zinc-500",
      ctaBtn: "bg-zinc-950 text-white hover:bg-zinc-800",
      toggleTrack: "bg-zinc-100 border-zinc-200/80",
      toggleActive: "bg-white text-zinc-950 shadow-sm",
      toggleIdle: "text-zinc-500 hover:text-zinc-800",
      gridLine: "border-zinc-200/75",
      barNonBillable: "bg-zinc-200/85 group-hover:bg-zinc-300",
      tooltip: "bg-zinc-950 text-white border-zinc-800 shadow-lg",
      iconBox: "bg-white border-zinc-200/85 text-zinc-700",
      divider: "border-zinc-200/75",
      avatar: "bg-zinc-900 text-white",
    };
  }, [isAuto, isDark]);

  const metrics = DASHBOARD_METRICS[timeframe];
  const earnings = DASHBOARD_EARNINGS[timeframe];
  const maxVal = timeframe === "month" ? 24000 : 80000;
  const activePoint =
    hoveredIdx !== null && earnings[hoveredIdx]
      ? earnings[hoveredIdx]
      : earnings[earnings.length - 1];

  const activeNavTitle =
    [...DASHBOARD_PRIMARY_NAV, ...DASHBOARD_TOOLS_NAV].find(
      (n) => n.id === activeNavId
    )?.label ?? "Overview";

  const triggerActionNotice = (message: string) => {
    setActionNotice(message);
  };

  return (
    <div
      className={cn(
        "flex h-full w-full select-none text-left",
        d.shell
      )}
    >
      {/* Left Sidebar (Shadcn Workspace Rail) */}
      <aside
        aria-label="Workspace sidebar"
        className={cn(
          "hidden w-[186px] shrink-0 flex-col justify-between border-r p-3 md:flex lg:w-[206px]",
          d.sidebar
        )}
      >
        <div className="space-y-3">
          {/* Workspace Switcher */}
          <div
            className={cn(
              "flex items-center justify-between rounded-lg border px-2.5 py-1.5",
              d.card
            )}
          >
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-sky-500/15 text-sky-600">
                <BrandMark className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0">
                <p
                  className={cn(
                    "truncate text-[12px] font-semibold leading-tight tracking-[-0.015em]",
                    d.heading
                  )}
                >
                  {brandName}
                </p>
                <p className={cn("truncate text-[10px] leading-tight", d.muted)}>
                  Studio Pro
                </p>
              </div>
            </div>
            <ChevronsUpDown className={cn("h-3.5 w-3.5 shrink-0", d.subtleText)} />
          </div>

          {/* Primary Nav */}
          <div className="space-y-0.5">
            {DASHBOARD_PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = activeNavId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNavId(item.id)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg border px-2.5 py-1.5 text-[12px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
                    isActive ? d.navActive : d.navIdle
                  )}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Icon className="h-3.5 w-3.5 shrink-0 opacity-80" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge ? (
                    <span
                      className={cn(
                        "rounded-md border px-1.5 py-0.5 text-[10px] font-semibold tabular-nums leading-none",
                        d.badge
                      )}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {/* Tools Section */}
          <div className={cn("border-t pt-2.5", d.divider)}>
            <p
              className={cn(
                "mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.08em]",
                d.subtleText
              )}
            >
              Tools
            </p>
            <div className="space-y-0.5">
              {DASHBOARD_TOOLS_NAV.map((item) => {
                const Icon = item.icon;
                const isActive = activeNavId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveNavId(item.id)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg border px-2.5 py-1.5 text-[12px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
                      isActive ? d.navActive : d.navIdle
                    )}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Icon className="h-3.5 w-3.5 shrink-0 opacity-80" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge ? (
                      <span
                        className={cn(
                          "rounded-md border px-1.5 py-0.5 text-[10px] font-semibold tabular-nums leading-none",
                          d.badge
                        )}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Account Pill */}
        <div
          className={cn(
            "flex items-center gap-2 rounded-lg border px-2 py-1.5",
            d.card
          )}
        >
          <span
            className={cn(
              "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold",
              d.avatar
            )}
          >
            AS
          </span>
          <div className="min-w-0 flex-1">
            <p
              className={cn(
                "truncate text-[11px] font-semibold leading-tight",
                d.heading
              )}
            >
              Morgan Lee
            </p>
            <p className={cn("truncate text-[10px] leading-tight", d.muted)}>
              morgan@flowboard.app
            </p>
          </div>
        </div>
      </aside>

      {/* Main Workspace Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Bar */}
        <div
          className={cn(
            "flex items-center justify-between gap-2 border-b px-3.5 py-2.5 sm:px-5",
            d.topbar
          )}
        >
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={cn(
                "truncate text-[13.5px] font-semibold tracking-[-0.02em] sm:text-[14.5px]",
                d.heading
              )}
            >
              {activeNavTitle}
            </span>
            <span
              className={cn(
                "hidden rounded-md border px-2 py-0.5 text-[10.5px] font-medium sm:inline-flex",
                d.badge
              )}
            >
              {timeframe === "month" ? "This month" : "Last 6 months"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div
              className={cn(
                "hidden items-center gap-2 rounded-lg border px-2.5 py-1 text-[11.5px] lg:flex",
                d.searchPill
              )}
            >
              <Search className="h-3 w-3 opacity-75" />
              <span>Search boards and cards…</span>
              <span
                className={cn(
                  "ml-2 rounded border px-1 py-0.5 text-[9.5px] font-semibold leading-none",
                  d.kbd
                )}
              >
                ⌘K
              </span>
            </div>

            <button
              type="button"
              aria-label="Notifications"
              onClick={() => triggerActionNotice("All notifications caught up")}
              className={cn(
                "relative flex h-7 w-7 items-center justify-center rounded-lg border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
                d.cardSubtle
              )}
            >
              <Bell className={cn("h-3.5 w-3.5", d.muted)} />
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-sky-500" />
            </button>

            <button
              type="button"
              onClick={() => triggerActionNotice("New card composer opened")}
              className={cn(
                "inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11.5px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
                d.ctaBtn
              )}
              style={{ color: isDark ? "#18181b" : "#ffffff" }}
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New card</span>
              <span className="sm:hidden">New</span>
            </button>
          </div>
        </div>

        {/* Main Dashboard Canvas */}
        <div className="flex flex-1 flex-col gap-2 overflow-hidden p-2.5 sm:gap-3.5 sm:p-4 lg:p-5">
          {/* 4 KPI Cards */}
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 sm:gap-3">
            {metrics.map((m) => (
              <div
                key={m.label}
                className={cn(
                  "rounded-xl border p-2.5 sm:p-3",
                  d.card
                )}
              >
                <p
                  className={cn(
                    "truncate text-[11px] font-medium tracking-[-0.01em]",
                    d.muted
                  )}
                >
                  {m.label}
                </p>
                <div className="mt-1.5 flex items-baseline justify-between gap-1.5">
                  <span
                    className={cn(
                      "text-[18px] font-bold tracking-[-0.03em] tabular-nums sm:text-[21px]",
                      d.heading
                    )}
                  >
                    {m.value}
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-0.5 rounded-full border px-1.5 py-0.5 text-[10px] font-semibold tabular-nums leading-none",
                      m.positive ? d.deltaPos : d.deltaNeg
                    )}
                  >
                    {m.positive ? (
                      <TrendingUp className="h-2.5 w-2.5" />
                    ) : (
                      <TrendingDown className="h-2.5 w-2.5" />
                    )}
                    {m.delta}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Lower Split: Earning Over Time Chart + Quick Actions */}
          <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-12">
            {/* Earning Over Time Card */}
            <div
              className={cn(
                "flex flex-col justify-between rounded-xl border p-3 sm:p-3.5 lg:col-span-8",
                d.card
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3
                    className={cn(
                      "text-[13px] font-semibold tracking-[-0.015em]",
                      d.heading
                    )}
                  >
                    Work completed
                  </h3>
                  <div className="mt-0.5 flex items-center gap-3 text-[10.5px]">
                    <span className={cn("inline-flex items-center gap-1.5", d.muted)}>
                      <span className="h-2 w-2 rounded-full bg-sky-400" />
                      In progress
                    </span>
                    <span className={cn("inline-flex items-center gap-1.5", d.muted)}>
                      <span className="h-2 w-2 rounded-full bg-zinc-300" />
                      Done
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <div
                    role="group"
                    aria-label="Chart timeframe"
                    className={cn(
                      "inline-flex items-center rounded-lg border p-0.5 text-[10.5px] font-medium",
                      d.toggleTrack
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setTimeframe("month");
                        setHoveredIdx(5);
                      }}
                      className={cn(
                        "rounded-md px-2 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
                        timeframe === "month" ? d.toggleActive : d.toggleIdle
                      )}
                    >
                      Month
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTimeframe("quarter");
                        setHoveredIdx(4);
                      }}
                      className={cn(
                        "rounded-md px-2 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
                        timeframe === "quarter" ? d.toggleActive : d.toggleIdle
                      )}
                    >
                      Quarter
                    </button>
                  </div>

                  <button
                    type="button"
                    aria-label="Export work report"
                    onClick={() => triggerActionNotice("Work report exported")}
                    className={cn(
                      "flex h-6 w-6 items-center justify-center rounded-md border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
                      d.cardSubtle
                    )}
                  >
                    <Download className={cn("h-3 w-3", d.muted)} />
                  </button>
                </div>
              </div>

              {/* Active Hover Summary Strip */}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[10px] sm:text-[11px]">
                <span className={cn("font-medium", d.muted)}>
                  Selected:{" "}
                  <span className={cn("font-semibold", d.heading)}>
                    {activePoint.label}
                  </span>
                </span>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                  <span className="font-semibold text-sky-600">
                    {activePoint.billable} cards
                  </span>
                  <span className={cn("text-[10.5px]", d.muted)}>
                    +{activePoint.nonBillable} completed
                  </span>
                </div>
              </div>

              {/* Bar Chart Plot */}
              <div className="relative mt-2.5 flex min-h-[135px] flex-1 flex-col justify-end pt-3">
                {/* Horizontal Dashed Gridlines */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-5 top-2 flex flex-col justify-between"
                >
                  {[0, 1, 2, 3].map((line) => (
                    <div
                      key={line}
                      className={cn("w-full border-t border-dashed", d.gridLine)}
                    />
                  ))}
                </div>

                {/* Columns */}
                <div className="relative z-10 flex h-[132px] items-end justify-between gap-1.5 sm:gap-2.5">
                  {earnings.map((pt, idx) => {
                    const billPct = Math.max(
                      12,
                      Math.round((pt.billable / maxVal) * 100)
                    );
                    const nonBillPct = Math.max(
                      8,
                      Math.round((pt.nonBillable / maxVal) * 100)
                    );
                    const isFocused = hoveredIdx === idx;
                    return (
                      <button
                        key={pt.label}
                        type="button"
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onFocus={() => setHoveredIdx(idx)}
                        onClick={() => setHoveredIdx(idx)}
                        aria-label={`${pt.label}: ${pt.billable} cards in progress`}
                        className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5 focus-visible:outline-none"
                      >
                        <div className="flex h-[108px] w-full items-end justify-center gap-1">
                          <div
                            style={{ height: `${billPct}%` }}
                            className={cn(
                              "relative w-full max-w-[26px] overflow-hidden rounded-t-md border-t-2 border-sky-500 bg-gradient-to-b from-sky-400/85 via-sky-300/55 to-sky-100/20 transition-opacity duration-200",
                              isFocused
                                ? "opacity-100 ring-2 ring-sky-400/40"
                                : "opacity-80 group-hover:opacity-100"
                            )}
                          />
                          <div
                            style={{ height: `${nonBillPct}%` }}
                            className={cn(
                              "hidden w-2 rounded-t-sm transition-opacity duration-200 sm:block",
                              d.barNonBillable
                            )}
                          />
                        </div>
                        <span
                          className={cn(
                            "text-[10px] font-medium tabular-nums",
                            isFocused ? d.heading : d.subtleText
                          )}
                        >
                          {pt.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Quick Actions Grid */}
            <div className="flex flex-col justify-between gap-2.5 lg:col-span-4">
              <div className="grid flex-1 grid-cols-2 gap-2.5">
                {DASHBOARD_QUICK_ACTIONS.map((action) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.id}
                      type="button"
                      onClick={() => triggerActionNotice(action.hint)}
                      className={cn(
                        "group flex flex-col items-start justify-between rounded-xl border p-3 text-left transition-transform duration-150 hover:-translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
                        d.cardSubtle
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-8 w-8 items-center justify-center rounded-lg border shadow-[0_1px_2px_rgba(15,23,42,0.04)]",
                          d.iconBox
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <span
                        className={cn(
                          "mt-3 text-[11.5px] font-semibold leading-snug tracking-[-0.01em]",
                          d.heading
                        )}
                      >
                        {action.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Subtle Status Bar */}
              <div
                className={cn(
                  "flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-[10.5px]",
                  d.card
                )}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                  <span className={cn("truncate font-medium", d.muted)}>
                    {actionNotice || "Your team is making steady progress"}
                  </span>
                </span>
                <span className={cn("shrink-0 font-semibold tabular-nums", d.heading)}>
                  99.9%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export const SkylineFreelanceHero = React.forwardRef<
  HTMLElement,
  SkylineFreelanceHeroProps
>(function SkylineFreelanceHero(
  {
    brandName = "Flow Board",
    headlineLine1 = "Make good work",
    headlineLine2 = "move forward",
    subheadline = "Give your team's projects a clear home. Plan work, share ownership, and see every task move from up next to done.",
    primaryCtaLabel = "Build your workspace",
    secondaryCtaLabel = "See features",
    navItems = DEFAULT_NAV_ITEMS,
    dashboardImageUrl = "",
    dashboardImageAlt = "Flow Board workspace dashboard preview",
    skyImageUrl = DEFAULT_SKY_IMAGE,
    trustedByText = "A clear rhythm for focused teams" ,
    partners = DEFAULT_PARTNERS,
    tiltAngle = 20,
    theme = "light",
    onPrimaryCtaClick,
    onSecondaryCtaClick,
    onThemeToggle,
    onTrialSubmit,
    className,
  },
  ref
) {
  const reducedMotion = Boolean(useReducedMotion());
  const uid = useId().replace(/:/g, "");
  const modalTitleId = `trial-modal-${uid}`;
  const navPillLayoutId = `nav-pill-${uid}`;
  const dashboardRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  const [isScrolled, setIsScrolled] = useState(false);
  const [activeNav, setActiveNav] = useState<string>("");
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [trialModalOpen, setTrialModalOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const clampedTilt = Math.max(
    0,
    Math.min(35, Number.isFinite(tiltAngle) ? tiltAngle : 20)
  );
  const rawScrollProgress = useMotionValue(0);
  const smoothScrollProgress = useSpring(rawScrollProgress, {
    stiffness: 180,
    damping: 28,
    mass: 0.45,
  });

  const dashboardRotateX = useTransform(
    smoothScrollProgress,
    [0, 1],
    reducedMotion ? [0, 0] : [clampedTilt, 0]
  );
  const dashboardScale = useTransform(
    smoothScrollProgress,
    [0, 1],
    reducedMotion ? [1, 1] : [0.92, 1]
  );
  const dashboardTranslateY = useTransform(
    smoothScrollProgress,
    [0, 1],
    reducedMotion ? [0, 0] : [18, 0]
  );
  const bezelSheenOpacity = useTransform(
    smoothScrollProgress,
    [0, 1],
    reducedMotion ? [0.15, 0.15] : [0.65, 0.14]
  );
  const cloudFarY = useTransform(
    smoothScrollProgress,
    [0, 1],
    reducedMotion ? [0, 0] : [0, -24]
  );
  const cloudNearY = useTransform(
    smoothScrollProgress,
    [0, 1],
    reducedMotion ? [0, 0] : [0, -52]
  );

  const isAuto = theme === "auto";
  const isDark = theme === "dark";

  useEffect(() => {
    setImgError(false);
  }, [dashboardImageUrl]);

  useEffect(() => {
    const updateScrollState = () => {
      const windowY = typeof window !== "undefined" ? window.scrollY : 0;
      let ancestorY = 0;
      let parent = sectionRef.current?.parentElement ?? null;
      while (parent) {
        if (parent.scrollTop > 0) {
          ancestorY = Math.max(ancestorY, parent.scrollTop);
        }
        parent = parent.parentElement;
      }

      const activeScrollY = Math.max(windowY, ancestorY);
      setIsScrolled(activeScrollY > 40);

      const progress = Math.max(
        0,
        Math.min(1, activeScrollY / SCROLL_SCRUB_DISTANCE)
      );
      rawScrollProgress.set(progress);
    };

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState, { passive: true });
    document.addEventListener("scroll", updateScrollState, {
      passive: true,
      capture: true,
    });
    return () => {
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
      document.removeEventListener("scroll", updateScrollState, {
        capture: true,
      });
    };
  }, [rawScrollProgress]);

  const setMergedRef = (node: HTMLElement | null) => {
    sectionRef.current = node;
    if (typeof ref === "function") {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  };

  const handlePrimaryCta = () => {
    if (onPrimaryCtaClick) {
      onPrimaryCtaClick();
      return;
    }
    setSubmitted(false);
    setEmailError("");
    setTrialModalOpen(true);
  };

  const handleSecondaryCta = () => {
    onSecondaryCtaClick?.();
    dashboardRef.current?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "center",
    });
  };

  const handleTrialFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError("Enter a valid email address.");
      return;
    }
    setEmailError("");
    setSubmitted(true);
    onTrialSubmit?.(trimmed);
  };

  const tokens = useMemo(() => {
    if (isAuto) {
      return {
        root: "bg-[#f9f8f8] text-[#171617] dark:bg-zinc-950 dark:text-zinc-50",
        skyLayer:
          "bg-[linear-gradient(180deg,#98bce1_0%,#a8c6e4_28%,#bdd3e6_54%,#d8dce0_78%,#e9e2da_100%)] dark:bg-[linear-gradient(180deg,#09111f_0%,#0f1c31_30%,#142238_62%,#111824_100%)]",
        skyImgOpacity:
          "opacity-40 mix-blend-screen dark:opacity-15 dark:mix-blend-luminosity",
        cloudFarFill: "fill-white/70 dark:fill-sky-200/[0.14]",
        cloudFarHighlight: "fill-white/85 dark:fill-sky-100/[0.2]",
        cloudFarShade: "fill-[#c9daec]/65 dark:fill-slate-950/35",
        cloudNearFill: "fill-white/92 dark:fill-sky-200/[0.19]",
        cloudNearHighlight: "fill-white dark:fill-white/[0.28]",
        cloudNearShade: "fill-[#bfd4ea]/60 dark:fill-slate-950/40",
        navPillScrolled:
          "bg-white/85 border-white/90 ring-1 ring-black/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_12px_36px_-10px_rgba(15,23,42,0.14)] dark:bg-zinc-900/85 dark:border-zinc-700/70 dark:ring-white/[0.05] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_14px_40px_-10px_rgba(0,0,0,0.65)]",
        navLink:
          "text-[#242326]/85 hover:text-[#111011] dark:text-zinc-300 dark:hover:text-white",
        navLinkActive: "text-[#111011] dark:text-white",
        navHoverPill:
          "bg-white/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] dark:bg-white/[0.09] dark:shadow-none",
        brandText: "text-[#161516] dark:text-zinc-50",
        headline: "text-[#141314] dark:text-zinc-50",
        subheadline: "text-[#353940] dark:text-zinc-300",
        primaryBtn:
          "bg-gradient-to-b from-[#312d2f] via-[#1d1a1b] to-[#110f10] text-white border border-[#3a3638]/70 shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.28),inset_0_-1px_1px_rgba(0,0,0,0.45),0_12px_28px_-8px_rgba(18,16,17,0.52),0_2px_6px_rgba(18,16,17,0.2)] hover:from-[#3a3538] hover:via-[#242022] hover:to-[#161314] dark:from-white dark:via-zinc-100 dark:to-zinc-200 dark:text-zinc-950 dark:border-white/80 dark:shadow-[inset_0_1px_0_rgba(255,255,255,1),0_12px_28px_-8px_rgba(0,0,0,0.55)]",
        primarySheen:
          "bg-gradient-to-r from-transparent via-white/25 to-transparent dark:via-black/10",
        secondaryBtn:
          "bg-white/60 text-[#181617] border border-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_8px_24px_-10px_rgba(15,23,42,0.14),0_1px_2px_rgba(15,23,42,0.06)] hover:bg-white/85 dark:bg-zinc-900/65 dark:text-zinc-100 dark:border-zinc-700/80 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_8px_24px_-10px_rgba(0,0,0,0.5)] dark:hover:bg-zinc-800/85",
        frameBezel:
          "bg-white/55 border-white/85 ring-1 ring-black/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_-8px_36px_-18px_rgba(15,23,42,0.16)] dark:bg-zinc-900/65 dark:border-zinc-700/65 dark:ring-white/[0.05] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_-10px_42px_-16px_rgba(0,0,0,0.65)]",
        frameInner:
          "bg-white border-zinc-200/85 dark:bg-zinc-950 dark:border-zinc-800",
        trustedSection: "bg-[#f9f8f8] dark:bg-zinc-950",
        trustedCaption: "text-[#6b6b70] dark:text-zinc-400",
        partnerText: "text-[#68686d] dark:text-zinc-400",
        monoBadgeText: "text-[#f9f8f8] dark:text-zinc-950",
        marqueeFadeLeft:
          "bg-gradient-to-r from-[#f9f8f8] via-[#f9f8f8]/85 to-transparent dark:from-zinc-950 dark:via-zinc-950/85",
        marqueeFadeRight:
          "bg-gradient-to-l from-[#f9f8f8] via-[#f9f8f8]/85 to-transparent dark:from-zinc-950 dark:via-zinc-950/85",
        drawer:
          "bg-white/95 border-zinc-200/90 dark:bg-zinc-900/95 dark:border-zinc-800",
        modal: "bg-white border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800",
        input:
          "bg-zinc-50 border-zinc-200 text-zinc-900 placeholder:text-zinc-400 dark:bg-zinc-950 dark:border-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500",
        mutedText: "text-zinc-500 dark:text-zinc-400",
        successIcon: "text-emerald-600 dark:text-emerald-400",
        successHeading: "text-emerald-700 dark:text-emerald-400",
      };
    }
    if (isDark) {
      return {
        root: "bg-zinc-950 text-zinc-50",
        skyLayer:
          "bg-[linear-gradient(180deg,#09111f_0%,#0f1c31_30%,#142238_62%,#111824_100%)]",
        skyImgOpacity: "opacity-15 mix-blend-luminosity",
        cloudFarFill: "fill-sky-200/[0.14]",
        cloudFarHighlight: "fill-sky-100/[0.2]",
        cloudFarShade: "fill-slate-950/35",
        cloudNearFill: "fill-sky-200/[0.19]",
        cloudNearHighlight: "fill-white/[0.28]",
        cloudNearShade: "fill-slate-950/40",
        navPillScrolled:
          "bg-zinc-900/85 border-zinc-700/70 ring-1 ring-white/[0.05] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_14px_40px_-10px_rgba(0,0,0,0.65)]",
        navLink: "text-zinc-300 hover:text-white",
        navLinkActive: "text-white",
        navHoverPill: "bg-white/[0.09]",
        brandText: "text-zinc-50",
        headline: "text-zinc-50",
        subheadline: "text-zinc-300",
        primaryBtn:
          "bg-gradient-to-b from-white via-zinc-100 to-zinc-200 text-zinc-950 border border-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,1),0_12px_28px_-8px_rgba(0,0,0,0.55)] hover:from-white hover:to-zinc-100",
        primarySheen:
          "bg-gradient-to-r from-transparent via-black/10 to-transparent",
        secondaryBtn:
          "bg-zinc-900/65 text-zinc-100 border border-zinc-700/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_8px_24px_-10px_rgba(0,0,0,0.5)] hover:bg-zinc-800/85",
        frameBezel:
          "bg-zinc-900/65 border-zinc-700/65 ring-1 ring-white/[0.05] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_-10px_42px_-16px_rgba(0,0,0,0.65)]",
        frameInner: "bg-zinc-950 border-zinc-800",
        trustedSection: "bg-zinc-950",
        trustedCaption: "text-zinc-400",
        partnerText: "text-zinc-400",
        monoBadgeText: "text-zinc-950",
        marqueeFadeLeft:
          "bg-gradient-to-r from-zinc-950 via-zinc-950/85 to-transparent",
        marqueeFadeRight:
          "bg-gradient-to-l from-zinc-950 via-zinc-950/85 to-transparent",
        drawer: "bg-zinc-900/95 border-zinc-800",
        modal: "bg-zinc-900 border-zinc-800",
        input:
          "bg-zinc-950 border-zinc-800 text-zinc-100 placeholder:text-zinc-500",
        mutedText: "text-zinc-400",
        successIcon: "text-emerald-400",
        successHeading: "text-emerald-400",
      };
    }
    return {
      root: "bg-[#f9f8f8] text-[#171617]",
      skyLayer:
        "bg-[linear-gradient(180deg,#98bce1_0%,#a8c6e4_28%,#bdd3e6_54%,#d8dce0_78%,#e9e2da_100%)]",
      skyImgOpacity: "opacity-40 mix-blend-screen",
      cloudFarFill: "fill-white/70",
      cloudFarHighlight: "fill-white/85",
      cloudFarShade: "fill-[#c9daec]/65",
      cloudNearFill: "fill-white/92",
      cloudNearHighlight: "fill-white",
      cloudNearShade: "fill-[#bfd4ea]/60",
      navPillScrolled:
        "bg-white/85 border-white/90 ring-1 ring-black/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_12px_36px_-10px_rgba(15,23,42,0.14)]",
      navLink: "text-[#242326]/85 hover:text-[#111011]",
      navLinkActive: "text-[#111011]",
      navHoverPill:
        "bg-white/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]",
      brandText: "text-[#161516]",
      headline: "text-[#141314]",
      subheadline: "text-[#353940]",
      primaryBtn:
        "bg-gradient-to-b from-[#312d2f] via-[#1d1a1b] to-[#110f10] text-white border border-[#3a3638]/70 shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.28),inset_0_-1px_1px_rgba(0,0,0,0.45),0_12px_28px_-8px_rgba(18,16,17,0.52),0_2px_6px_rgba(18,16,17,0.2)] hover:from-[#3a3538] hover:via-[#242022] hover:to-[#161314]",
      primarySheen:
        "bg-gradient-to-r from-transparent via-white/25 to-transparent",
      secondaryBtn:
        "bg-white/60 text-[#181617] border border-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_8px_24px_-10px_rgba(15,23,42,0.14),0_1px_2px_rgba(15,23,42,0.06)] hover:bg-white/85",
      frameBezel:
        "bg-white/55 border-white/85 ring-1 ring-black/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_-8px_36px_-18px_rgba(15,23,42,0.16)]",
      frameInner: "bg-white border-zinc-200/85",
      trustedSection: "bg-[#f9f8f8]",
      trustedCaption: "text-[#6b6b70]",
      partnerText: "text-[#68686d]",
      monoBadgeText: "text-[#f9f8f8]",
      marqueeFadeLeft:
        "bg-gradient-to-r from-[#f9f8f8] via-[#f9f8f8]/85 to-transparent",
      marqueeFadeRight:
        "bg-gradient-to-l from-[#f9f8f8] via-[#f9f8f8]/85 to-transparent",
      drawer: "bg-white/95 border-zinc-200/90",
      modal: "bg-white border-zinc-200",
      input:
        "bg-zinc-50 border-zinc-200 text-zinc-900 placeholder:text-zinc-400",
      mutedText: "text-zinc-500",
      successIcon: "text-emerald-600",
      successHeading: "text-emerald-700",
    };
  }, [isAuto, isDark]);

  const repeatedPartners = useMemo(
    () => [...partners, ...partners],
    [partners]
  );

  const headlineLine1Words = useMemo(
    () => headlineLine1.trim().split(/\s+/).filter(Boolean),
    [headlineLine1]
  );
  const headlineLine2Words = useMemo(
    () => headlineLine2.trim().split(/\s+/).filter(Boolean),
    [headlineLine2]
  );
  const subheadlineWords = useMemo(
    () => subheadline.trim().split(/\s+/).filter(Boolean),
    [subheadline]
  );

  const highlightedNav = hoveredNav ?? activeNav;

  return (
    <section
      ref={setMergedRef}
      id="top"
      aria-label={`${brandName} workspace hero`}
      className={cn(
        "relative w-full overflow-x-clip antialiased",
        `skyline-font-${uid}`,
        tokens.root,
        className
      )}
    >
      <style>{`
        @import url('https://api.fontshare.com/v2/css?f[]=satoshi@400,500,600,700&display=swap');
        .skyline-font-${uid} {
          font-family: 'Satoshi', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        }
        @keyframes skyline-marquee-${uid} {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .skyline-marquee-track-${uid} {
          animation: skyline-marquee-${uid} 28s linear infinite;
        }
        .skyline-marquee-track-${uid}:hover {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .skyline-marquee-track-${uid} {
            animation: none;
          }
        }
      `}</style>

      {/* Sticky Morphing Navigation Bar (Zero-Height Wrapper -> Zero Top Gap) */}
      <div className="sticky top-0 z-40 h-0 w-full overflow-visible">
        <div className="w-full px-4 pt-3 sm:px-6 sm:pt-4">
          <motion.header
            layout={!reducedMotion}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className={cn(
              "mx-auto flex items-center justify-between border backdrop-blur-md",
              isScrolled
                ? cn(
                    "max-w-[780px] rounded-full px-3.5 py-2 sm:px-5",
                    tokens.navPillScrolled
                  )
                : "max-w-[1160px] rounded-full border-transparent bg-transparent px-2 py-2.5 backdrop-blur-none"
            )}
          >
            <a
              href="#top"
              onClick={(e) => e.preventDefault()}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-1.5 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
                tokens.brandText
              )}
            >
              <BrandMark />
              <span className="text-[17px] font-bold tracking-[-0.03em]">
                {brandName}
              </span>
            </a>

            <nav
              aria-label="Primary navigation"
              onMouseLeave={() => setHoveredNav(null)}
              className="hidden items-center gap-0.5 md:flex"
            >
              {navItems.map((item) => {
                const isHighlighted = highlightedNav === item.label;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onMouseEnter={() => setHoveredNav(item.label)}
                    onFocus={() => setHoveredNav(item.label)}
                    onBlur={() => setHoveredNav(null)}
                    onClick={() => {
                      setActiveNav(item.label);
                      if (item.href?.startsWith("#")) {
                        document.querySelector(item.href)?.scrollIntoView({
                          behavior: reducedMotion ? "auto" : "smooth",
                        });
                      } else if (item.href) {
                        window.location.assign(item.href);
                      }
                    }}
                    className={cn(
                      "relative rounded-full px-3.5 py-1.5 text-[14px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
                      isHighlighted ? tokens.navLinkActive : tokens.navLink
                    )}
                  >
                    {isHighlighted && (
                      <motion.span
                        layoutId={reducedMotion ? undefined : navPillLayoutId}
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 34,
                        }}
                        aria-hidden="true"
                        className={cn(
                          "pointer-events-none absolute inset-0 rounded-full backdrop-blur-sm",
                          tokens.navHoverPill
                        )}
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
                title={`Switch to ${isDark ? "light" : "dark"} mode`}
                onClick={onThemeToggle}
                className={cn(
                  "inline-flex h-9 w-9 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
                  tokens.secondaryBtn
                )}
                style={{ color: isDark ? "#f4f4f5" : "#181617" }}
              >
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={handlePrimaryCta}
                className={cn(
                  "group relative hidden overflow-hidden rounded-full px-5 py-2.5 text-[13.5px] font-medium transition-transform duration-200 hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.985] md:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
                  tokens.primaryBtn
                )}
                style={{ color: isDark ? "#18181b" : "#ffffff" }}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 transition-transform duration-700 ease-out group-hover:translate-x-[340%]",
                    tokens.primarySheen
                  )}
                />
                <span className="relative z-10">{primaryCtaLabel}</span>
              </button>

              <button
                type="button"
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className={cn(
                  "inline-flex h-9 w-9 items-center justify-center rounded-full md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
                  tokens.secondaryBtn
                )}
              >
                {mobileMenuOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
              </button>
            </div>
          </motion.header>

          {/* Mobile Navigation Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: SMOOTH_EASE }}
                className={cn(
                  "mx-auto mt-2 max-w-[780px] rounded-2xl border p-3 backdrop-blur-md shadow-lg md:hidden",
                  tokens.drawer
                )}
              >
                <div className="flex flex-col gap-1">
                  {navItems.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setActiveNav(item.label);
                        setMobileMenuOpen(false);
                        if (item.href?.startsWith("#")) {
                          document.querySelector(item.href)?.scrollIntoView({
                            behavior: reducedMotion ? "auto" : "smooth",
                          });
                        } else if (item.href) {
                          window.location.assign(item.href);
                        }
                      }}
                      className={cn(
                        "w-full rounded-xl px-3.5 py-2 text-left text-[14px] font-medium",
                        activeNav === item.label
                          ? tokens.navLinkActive
                          : tokens.navLink
                      )}
                    >
                      {item.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handlePrimaryCta();
                    }}
                    className={cn(
                      "mt-2 w-full rounded-full px-4 py-2.5 text-center text-[14px] font-medium",
                      tokens.primaryBtn
                    )}
                  >
                    {primaryCtaLabel}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Atmospheric Multi-Layer Sky & Volumetric White Clouds Backdrop */}
      <div
        className={cn(
          "relative w-full overflow-hidden pt-[76px]",
          tokens.skyLayer
        )}
      >
        {/* Layer 1: Soft Sky Photo Texture (Radial Center Clearance) */}
        {skyImageUrl ? (
          <img
            src={skyImageUrl}
            alt=""
            aria-hidden="true"
            style={{
              maskImage:
                "linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.65) 65%, rgba(0,0,0,0) 100%)",
              WebkitMaskImage:
                "linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.65) 65%, rgba(0,0,0,0) 100%)",
            }}
            className={cn(
              "pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-center",
              tokens.skyImgOpacity
            )}
          />
        ) : null}

        {/* Layer 2: Far Volumetric Cloud Plane (Drift-In Entrance + Subtle Scroll Parallax) */}
        <motion.div
          aria-hidden="true"
          style={{ y: cloudFarY }}
          animate={reducedMotion ? undefined : { x: [-90, 90, -90], y: [0, -12, 0] }}
          transition={{ duration: 15, ease: "easeInOut", repeat: Infinity }}
          className="pointer-events-none absolute inset-x-0 top-10 z-[1] mx-auto max-w-[1680px]"
        >
          <motion.div
            initial={
              reducedMotion ? { opacity: 0.8 } : { opacity: 0, x: -36 }
            }
            animate={{ opacity: 0.8, x: 0 }}
            transition={{ duration: 0.95, delay: 0.04, ease: SMOOTH_EASE }}
            className="absolute -left-36 top-4 h-[260px] w-[480px] sm:-left-20 sm:h-[310px] sm:w-[560px]"
          >
            <VolumetricCloudBank
              side="left"
              fillClass={tokens.cloudFarFill}
              highlightClass={tokens.cloudFarHighlight}
              shadeClass={tokens.cloudFarShade}
              uid={`far-${uid}`}
            />
          </motion.div>
          <motion.div
            initial={reducedMotion ? { opacity: 0.8 } : { opacity: 0, x: 36 }}
            animate={{ opacity: 0.8, x: 0 }}
            transition={{ duration: 0.95, delay: 0.08, ease: SMOOTH_EASE }}
            className="absolute -right-36 top-0 h-[270px] w-[500px] sm:-right-20 sm:h-[320px] sm:w-[580px]"
          >
            <VolumetricCloudBank
              side="right"
              fillClass={tokens.cloudFarFill}
              highlightClass={tokens.cloudFarHighlight}
              shadeClass={tokens.cloudFarShade}
              uid={`far-${uid}`}
            />
          </motion.div>
        </motion.div>

        {/* Layer 3: Near Sunlit White Cumulus Cloud Plane (Drift-In Entrance + Deeper Scroll Parallax) */}
        <motion.div
          aria-hidden="true"
          style={{ y: cloudNearY }}
          animate={reducedMotion ? undefined : { x: [110, -110, 110], y: [0, 18, 0] }}
          transition={{ duration: 19, ease: "easeInOut", repeat: Infinity }}
          className="pointer-events-none absolute inset-x-0 top-36 z-[2] mx-auto max-w-[1680px]"
        >
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, x: -48 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1.05, delay: 0.1, ease: SMOOTH_EASE }}
            className="absolute -left-44 top-10 h-[280px] w-[520px] sm:-left-28 sm:h-[340px] sm:w-[620px]"
          >
            <VolumetricCloudBank
              side="left"
              fillClass={tokens.cloudNearFill}
              highlightClass={tokens.cloudNearHighlight}
              shadeClass={tokens.cloudNearShade}
              uid={`near-${uid}`}
            />
          </motion.div>
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, x: 48 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1.05, delay: 0.14, ease: SMOOTH_EASE }}
            className="absolute -right-44 top-6 h-[290px] w-[540px] sm:-right-28 sm:h-[350px] sm:w-[640px]"
          >
            <VolumetricCloudBank
              side="right"
              fillClass={tokens.cloudNearFill}
              highlightClass={tokens.cloudNearHighlight}
              shadeClass={tokens.cloudNearShade}
              uid={`near-${uid}`}
            />
          </motion.div>
        </motion.div>

        {/* Layer 4: Ultra-Subtle Optical Grain (Eliminates Gradient Banding) */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[3] h-full w-full opacity-[0.024]"
        >
          <filter id={`sky-grain-${uid}`}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.8"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <rect
            width="100%"
            height="100%"
            filter={`url(#sky-grain-${uid})`}
          />
        </svg>

        {/* Hero Center Copy & Premium Machined Pill CTAs */}
        <div className="relative z-10 mx-auto w-full max-w-[1160px] px-5 pb-0 pt-10 text-center sm:px-6 sm:pt-20 md:pt-24">
          <h1
            className={cn(
              "mx-auto max-w-[780px] text-center text-balance text-[clamp(2.1rem,9vw,2.85rem)] font-bold leading-[1.04] tracking-[-0.045em] sm:text-[58px] sm:leading-[1.03] lg:text-[70px]",
              tokens.headline
            )}
            style={{ marginInline: "auto", textAlign: "center" }}
          >
            <span className="block">
              {headlineLine1Words.map((word, idx) => (
                <React.Fragment key={`h1-l1-${idx}`}>
                  <motion.span
                    initial={
                      reducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 14, filter: "blur(12px)" }
                    }
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{
                      duration: 0.56,
                      delay: 0.12 + idx * 0.065,
                      ease: SMOOTH_EASE,
                    }}
                    className="inline-block will-change-[transform,opacity,filter]"
                  >
                    {word}
                  </motion.span>
                  {idx < headlineLine1Words.length - 1 ? " " : null}
                </React.Fragment>
              ))}
            </span>
            <span className="block">
              {headlineLine2Words.map((word, idx) => {
                const globalIdx = headlineLine1Words.length + idx;
                return (
                  <React.Fragment key={`h1-l2-${idx}`}>
                    <motion.span
                      initial={
                        reducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: 14, filter: "blur(12px)" }
                      }
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      transition={{
                        duration: 0.56,
                        delay: 0.12 + globalIdx * 0.065,
                        ease: SMOOTH_EASE,
                      }}
                      className="inline-block will-change-[transform,opacity,filter]"
                    >
                      {word}
                    </motion.span>
                    {idx < headlineLine2Words.length - 1 ? " " : null}
                  </React.Fragment>
                );
              })}
            </span>
          </h1>

          <p
            className={cn(
              "mx-auto mt-4 w-full max-w-[540px] px-1 text-center text-pretty text-[15px] font-normal leading-[1.6] tracking-[-0.01em] sm:mt-5 sm:px-0 sm:text-[17px]",
              tokens.subheadline
            )}
            style={{ textAlign: "center", marginInline: "auto" }}
          >
            {subheadlineWords.map((word, idx) => (
              <React.Fragment key={`sub-${idx}`}>
                <motion.span
                  initial={
                    reducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: 7, filter: "blur(8px)" }
                  }
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{
                    duration: 0.44,
                    delay: 0.46 + idx * 0.026,
                    ease: SMOOTH_EASE,
                  }}
                  className="inline-block will-change-[transform,opacity,filter]"
                >
                  {word}
                </motion.span>
                {idx < subheadlineWords.length - 1 ? " " : null}
              </React.Fragment>
            ))}
          </p>

          <div className="mx-auto mt-6 flex w-full max-w-[360px] flex-col items-center justify-center gap-3 min-[420px]:mt-8 min-[420px]:w-auto min-[420px]:max-w-none min-[420px]:flex-row min-[420px]:gap-3.5">
            <motion.div
              initial={
                reducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: 12, scale: 0.96, filter: "blur(6px)" }
              }
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              transition={{ duration: 0.52, delay: 0.64, ease: SMOOTH_EASE }}
            >
              <button
                type="button"
                onClick={handlePrimaryCta}
                className={cn(
                  "group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full px-7 py-3.5 text-[14.5px] font-medium transition-transform duration-200 hover:-translate-y-[1.5px] active:translate-y-0 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 min-[420px]:w-auto",
                  tokens.primaryBtn
                )}
                style={{ color: isDark ? "#18181b" : "#ffffff" }}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 transition-transform duration-700 ease-out group-hover:translate-x-[340%]",
                    tokens.primarySheen
                  )}
                />
                <span className="relative z-10">{primaryCtaLabel}</span>
              </button>
            </motion.div>

            <motion.div
              initial={
                reducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: 12, scale: 0.96, filter: "blur(6px)" }
              }
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              transition={{ duration: 0.52, delay: 0.74, ease: SMOOTH_EASE }}
            >
              <button
                type="button"
                onClick={handleSecondaryCta}
                className={cn(
                  "group inline-flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-7 py-3.5 text-[14.5px] font-medium backdrop-blur-xl transition-transform duration-200 hover:-translate-y-[1.5px] active:translate-y-0 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 min-[420px]:w-auto",
                  tokens.secondaryBtn
                )}
              >
                <span>{secondaryCtaLabel}</span>
              </button>
            </motion.div>
          </div>

          {/* Scroll-Scrubbed 3D Perspective Dashboard Showcase (Flush-Clipped into Horizon Shelf) */}
          <div
            ref={dashboardRef}
            style={{ perspective: "1200px" }}
            className="mx-auto mt-12 -mb-[2px] max-w-[1040px] sm:mt-16"
          >
            <motion.div
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.65, delay: 0.22, ease: SMOOTH_EASE }}
              style={{
                rotateX: dashboardRotateX,
                scale: dashboardScale,
                y: dashboardTranslateY,
                transformOrigin: "50% 100%",
                transformStyle: "preserve-3d",
                willChange: "transform",
              }}
              className={cn(
                "relative overflow-hidden rounded-t-[20px] rounded-b-none border border-b-0 p-1 pb-0 backdrop-blur-md sm:rounded-t-[28px] sm:p-3 sm:pb-0",
                tokens.frameBezel
              )}
            >
              {/* Scroll-Synced Optical Glass Top Sheen */}
              <motion.div
                aria-hidden="true"
                style={{ opacity: bezelSheenOpacity }}
                className="pointer-events-none absolute inset-x-4 top-0 h-[1px] bg-gradient-to-r from-transparent via-white to-transparent"
              />

              <div
                className={cn(
                  "relative min-h-[550px] w-full overflow-hidden rounded-t-[15px] rounded-b-none border border-b-0 sm:aspect-[16/10] sm:min-h-0 sm:rounded-t-[19px]",
                  tokens.frameInner
                )}
              >
                {dashboardImageUrl && !imgError ? (
                  <img
                    src={dashboardImageUrl}
                    alt={dashboardImageAlt}
                    loading="eager"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <FlowBoardWorkspaceDashboard
                    brandName={brandName}
                    theme={theme}
                  />
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Product statement without placeholder partner wordmarks */}
      <div
        className={cn(
          "relative z-20 w-full py-14 sm:py-16",
          tokens.trustedSection
        )}
      >
        <p
          className={cn(
            "mx-auto max-w-[780px] px-4 text-center text-[14px] font-medium tracking-[-0.01em] tabular-nums sm:px-6",
            tokens.trustedCaption
          )}
        >
          {trustedByText}
        </p>
      </div>

      {/* Free Trial Modal */}
      <AnimatePresence>
        {trialModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4 backdrop-blur-[2px]"
            onClick={() => setTrialModalOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby={modalTitleId}
              initial={
                reducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, scale: 0.96, y: 8 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.96, y: 8 }
              }
              transition={{ duration: 0.22, ease: SMOOTH_EASE }}
              onClick={(e) => e.stopPropagation()}
              className={cn(
                "w-full max-w-[390px] rounded-2xl border p-6 shadow-2xl",
                tokens.modal
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2
                    id={modalTitleId}
                    className={cn("text-[16px] font-semibold", tokens.headline)}
                  >
                    Start your free {brandName} workspace
                  </h2>
                  <p
                    className={cn(
                      "mt-1 text-xs leading-relaxed",
                      tokens.mutedText
                    )}
                  >
                    Keep projects, cards, and team updates together in one calm
                    workspace.
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close dialog"
                  onClick={() => setTrialModalOpen(false)}
                  className={cn(
                    "rounded-lg p-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
                    tokens.navLink
                  )}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {submitted ? (
                <div className="mt-5 rounded-xl bg-emerald-500/10 p-4 text-center">
                  <CheckCircle2
                    className={cn("mx-auto h-6 w-6", tokens.successIcon)}
                  />
                  <p
                    className={cn(
                      "mt-2 text-sm font-semibold",
                      tokens.successHeading
                    )}
                  >
                    Workspace invite sent
                  </p>
                  <p className={cn("mt-1 text-xs", tokens.mutedText)}>
                    Check {email} to activate your free {brandName} trial.
                  </p>
                  <button
                    type="button"
                    onClick={() => setTrialModalOpen(false)}
                    className={cn(
                      "mt-4 rounded-full px-5 py-2 text-xs font-medium",
                      tokens.primaryBtn
                    )}
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleTrialFormSubmit}
                  className="mt-5 space-y-3"
                  noValidate
                >
                  <div>
                    <label
                      htmlFor={`${modalTitleId}-email`}
                      className={cn(
                        "mb-1.5 block text-xs font-medium",
                        tokens.headline
                      )}
                    >
                      Work email
                    </label>
                    <input
                      id={`${modalTitleId}-email`}
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (emailError) setEmailError("");
                      }}
                      placeholder="alex@studio.com"
                      className={cn(
                        "w-full rounded-xl border px-3.5 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
                        tokens.input
                      )}
                    />
                    {emailError && (
                      <p className="mt-1 text-xs text-red-500">{emailError}</p>
                    )}
                  </div>
                  <button
                    type="submit"
                    className={cn(
                      "inline-flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
                      tokens.primaryBtn
                    )}
                  >
                    {primaryCtaLabel}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
});

SkylineFreelanceHero.displayName = "SkylineFreelanceHero";

export { SkylineFreelanceHero as component, SkylineFreelanceHero as Component };
export default SkylineFreelanceHero;
