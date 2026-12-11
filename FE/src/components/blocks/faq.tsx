import Link from "next/link";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

const categories = [
  {
    title: "Getting Started",
    questions: [
      {
        question: "Is Flow Board free to use?",
        answer:
          "You can create an account and use the features available in the current beta.",
      },
      {
        question: "What can I do with Flow Board?",
        answer:
          "Create organizations and boards, add members, and track cards across up next, in progress, and done.",
      },
      {
        question: "Do I need to install anything?",
        answer:
          "No installation needed. Flow Board runs entirely in your browser. Just sign up and start building your first board in minutes.",
      },
    ],
  },
  {
    title: "Your Account",
    questions: [
      {
        question: "How do I add team members?",
        answer:
          "Add existing users to your organization by their username from the workspace page.",
      },
      {
        question: "Does Flow Board support integrations?",
        answer: "Third-party integrations are not currently available.",
      },
    ],
  },
  {
    title: "Beta Program",
    questions: [
      {
        question: "Is Flow Board in beta?",
        answer:
          "Yes, Flow Board is currently in beta. You may encounter bugs or incomplete features. We're actively improving the product and appreciate your feedback.",
      },
      {
        question: "How do I report a bug or suggest a feature?",
        answer:
          "Visit the Contact page for a link to the project’s GitHub issues, where you can report bugs or suggest improvements.",
      },
    ],
  },
];

export const FAQ = ({
  headerTag = "h2",
  className,
  className2,
}: {
  headerTag?: "h1" | "h2";
  className?: string;
  className2?: string;
}) => {
  return (
    <section className={cn("py-28 lg:py-32", className)}>
      <div className="container max-w-5xl">
        <div className={cn("mx-auto grid gap-16 lg:grid-cols-2", className2)}>
          <div className="space-y-4">
            {headerTag === "h1" ? (
              <h1 className="text-2xl tracking-tight md:text-4xl lg:text-5xl">
                Got Questions?
              </h1>
            ) : (
              <h2 className="text-2xl tracking-tight md:text-4xl lg:text-5xl">
                Got Questions?
              </h2>
            )}
            <p className="text-muted-foreground max-w-md leading-snug lg:mx-auto">
              If you can't find what you're looking for,{" "}
              <Link href="/contact" className="underline underline-offset-4">
                get in touch
              </Link>
              .
            </p>
          </div>

          <div className="grid gap-6 text-start">
            {categories.map((category, categoryIndex) => (
              <div key={category.title} className="">
                <h3 className="text-muted-foreground border-b py-4">
                  {category.title}
                </h3>
                <Accordion type="single" collapsible className="w-full">
                  {category.questions.map((item, i) => (
                    <AccordionItem key={i} value={`${categoryIndex}-${i}`}>
                      <AccordionTrigger>{item.question}</AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
