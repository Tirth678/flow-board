import { Background } from "@/components/background";
import { FAQ } from "@/components/blocks/faq";

export default function Page() {
  return (
    <Background>
      <FAQ
        className="py-24 lg:pt-36 lg:pb-28"
        className2="max-w-3xl lg:grid-cols-1"
        headerTag="h1"
      />
    </Background>
  );
}
