import { Background } from "@/components/background";
import { FAQ } from "@/components/blocks/faq";
import { Features } from "@/components/blocks/features";
import { Pricing } from "@/components/blocks/pricing";
import { ResourceAllocation } from "@/components/blocks/resource-allocation";
import SkylineFreelanceHeroDemo from "@/components/skyline-freelance-hero-demo";

export default function Home() {
  return (
    <>
      <SkylineFreelanceHeroDemo />
      <Background className="via-muted to-muted/80">
        <Features />
        <ResourceAllocation />
      </Background>
      <Background variant="bottom">
        <Pricing />
        <FAQ />
      </Background>
    </>
  );
}
