"use client";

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
};

export default function SkylineFreelanceHeroDemo(
  props: Partial<typeof settings>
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
        theme="light"
      />
    </div>
  );
}

export { SkylineFreelanceHeroDemo as Demo, SkylineFreelanceHeroDemo as demo };
