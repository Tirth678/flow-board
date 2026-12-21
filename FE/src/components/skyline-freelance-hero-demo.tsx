import React from "react";
import { SkylineFreelanceHero } from "@/components/ui/skyline-freelance-hero";

const settings = {
  brandName: "Flow Board",
  headlineLine1: "Your team's work,",
  headlineLine2: "all in one board",
  subheadline: "A lightweight, easy-to-use task management app for teams. Organize work with boards, lists, and cards.",
  primaryCtaLabel: "Get Started Free",
  secondaryCtaLabel: "See features",
  tiltAngle: 20,
  dashboardImageUrl: "/landing-board-desktop.webp",
  dashboardMobileImageUrl: "/landing-board-mobile.webp",
  dashboardImageAlt: "Flow Board project board with cards organized by status",
  trustedByText: "A calmer way to plan, share, and finish team work",
  partners: [],
  navItems: [
    { label: "Features", href: "/features" },
    { label: "How it works", href: "/how-it-works" },
    { label: "Pricing", href: "/pricing" },
    { label: "FAQ", href: "/faq" },
  ],
};

export default function SkylineFreelanceHeroDemo(
  props: Partial<typeof settings> & {
    theme?: "auto" | "light" | "dark";
    onThemeToggle?: () => void;
  }
) {
  const config = { ...settings, ...props };

  return (
    <div className="w-full">
      <SkylineFreelanceHero
        brandName={config.brandName}
        headlineLine1={config.headlineLine1}
        headlineLine2={config.headlineLine2}
        subheadline={config.subheadline}
        primaryCtaLabel={config.primaryCtaLabel}
        secondaryCtaLabel={config.secondaryCtaLabel}
        tiltAngle={config.tiltAngle}
        dashboardImageUrl={config.dashboardImageUrl}
        dashboardMobileImageUrl={config.dashboardMobileImageUrl}
        dashboardImageAlt={config.dashboardImageAlt}
        partners={config.partners}
        navItems={config.navItems}
        trustedByText={config.trustedByText}
        onPrimaryCtaClick={() => window.location.assign("/signup")}
        onSecondaryCtaClick={() => window.location.assign("/features")}
        onThemeToggle={props.onThemeToggle}
        theme={props.theme || "light"}
      />
    </div>
  );
}

export { SkylineFreelanceHeroDemo as Demo, SkylineFreelanceHeroDemo as demo };
