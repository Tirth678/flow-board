import { AlignLeft, GripVertical } from "lucide-react";

import { FlowCard } from "@/lib/api";

type BoardCardProps = {
  card: FlowCard;
  onOpen: () => void;
  onDragStart: () => void;
  onDragEnd: () => void;
};

export function BoardCard({
  card,
  onOpen,
  onDragStart,
  onDragEnd,
}: BoardCardProps) {
  return (
    <article
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className="group dark:border-border dark:bg-card cursor-grab rounded-lg border border-[#e9eaf0] bg-white p-4 shadow-[0_2px_5px_rgba(30,35,60,0.04)] transition-shadow hover:shadow-md active:cursor-grabbing"
    >
      <button onClick={onOpen} className="w-full text-left">
        <div className="flex items-start justify-between gap-2">
          <span className="text-[13px] leading-5 font-semibold">
            {card.title}
          </span>
          <GripVertical className="size-4 shrink-0 text-[#c5c7d1]" />
        </div>
        {card.description && (
          <p className="text-muted-foreground mt-2 line-clamp-2 text-xs leading-5">
            {card.description}
          </p>
        )}
        <div className="dark:border-border mt-5 flex items-center justify-between border-t border-[#f0f0f4] pt-3">
          <span className="flex items-center gap-1.5 text-[11px] text-[#9a9daa]">
            <AlignLeft className="size-3.5" />{" "}
            {card.description ? "Description" : "No description"}
          </span>
          {card.createdAt && (
            <span className="text-[11px] text-[#9a9daa]">
              {new Date(card.createdAt).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
              })}
            </span>
          )}
        </div>
      </button>
    </article>
  );
}
