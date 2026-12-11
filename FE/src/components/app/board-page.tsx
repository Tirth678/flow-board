"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  CalendarDays,
  LayoutGrid,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

import { BoardCard } from "@/components/app/board-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Board, CardStatus, FlowCard, flowApi } from "@/lib/api";
import { cn } from "@/lib/utils";

const columns: { status: CardStatus; title: string }[] = [
  { status: "up_next", title: "Up next" },
  { status: "in_progress", title: "In progress" },
  { status: "done", title: "Done" },
];

export function BoardPage({
  boardId,
  orgId,
}: {
  boardId: string;
  orgId: string;
}) {
  const router = useRouter();
  const [cards, setCards] = useState<FlowCard[]>([]);
  const [boards, setBoards] = useState<Board[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [dragged, setDragged] = useState<string | null>(null);
  const [over, setOver] = useState<CardStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const [error, setError] = useState("");
  const board = useMemo(
    () => boards.find((item) => item._id === boardId),
    [boardId, boards],
  );
  const selected = cards.find((card) => card._id === selectedId);
  const load = useCallback(async () => {
    if (!flowApi.token) {
      router.push("/login");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const [cardsResponse, boardsResponse] = await Promise.all([
        flowApi.listCards(boardId),
        flowApi.listBoards(orgId),
      ]);
      setCards(cardsResponse.cards || []);
      setBoards(boardsResponse.boards || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load board");
    } finally {
      setLoading(false);
    }
  }, [boardId, orgId, router]);
  useEffect(() => {
    load();
  }, [load]);
  const createCard = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving("card");
    setError("");
    try {
      await flowApi.createCard(boardId, { title, description });
      setTitle("");
      setDescription("");
      setCreating(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create card");
    } finally {
      setSaving("");
    }
  };
  const updateStatus = async (cardId: string, status: CardStatus) => {
    setSaving(cardId);
    setError("");
    try {
      await flowApi.updateCardStatus(cardId, status);
      setCards((current) =>
        current.map((card) =>
          card._id === cardId ? { ...card, status } : card,
        ),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update card");
    } finally {
      setSaving("");
    }
  };
  const deleteCard = async (cardId: string) => {
    if (!window.confirm("Delete this card? This cannot be undone.")) return;
    setSaving(cardId);
    setError("");
    try {
      await flowApi.deleteCard(cardId);
      setCards((current) => current.filter((card) => card._id !== cardId));
      setSelectedId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete card");
    } finally {
      setSaving("");
    }
  };
  const done = cards.filter((card) => card.status === "done").length;
  const colors: Record<CardStatus, string> = {
    up_next: "bg-[#a3a7b7]",
    in_progress: "bg-[#eeb95c]",
    done: "bg-[#53bd91]",
  };
  return (
    <div className="mx-auto max-w-[1500px]">
      <div className="text-muted-foreground mb-6 text-xs">
        <Link href="/app/organizations" className="hover:text-primary">
          Organizations
        </Link>
        <span className="mx-2 text-[#c4c5ce]">/</span>
        <span className="text-foreground font-medium">
          {board?.name || "Board"}
        </span>
      </div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-[#eeecff] text-[#6d5fe5]">
              <LayoutGrid className="size-5" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">
                {board?.name || "Board"}
              </h1>
              <p className="text-muted-foreground mt-1 text-sm">
                {board?.description || "A shared space to keep work moving."}
              </p>
            </div>
          </div>
        </div>
        <button
          onClick={() => setCreating(true)}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#6558e8] px-4 text-sm font-semibold text-white hover:bg-[#5548d4]"
        >
          <Plus className="size-4" /> New card
        </button>
      </div>
      <div className="dark:border-border mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#e8e9ef]">
        <div className="flex items-center gap-2 border-b-2 border-[#6558e8] px-1 pb-3 text-sm font-semibold text-[#6558e8]">
          <LayoutGrid className="size-4" /> Board view
        </div>
        <div className="text-muted-foreground pb-3 text-xs">
          <span className="text-foreground font-semibold">{done}</span> of{" "}
          {cards.length} cards completed
        </div>
      </div>
      <div className="my-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">
            All work{" "}
            <span className="dark:bg-muted ml-1 rounded-md bg-[#eeeff3] px-1.5 py-0.5 text-xs text-[#858998]">
              {cards.length}
            </span>
          </h2>
          <p className="text-muted-foreground mt-1 text-xs">
            Drag cards between stages to update their status.
          </p>
        </div>
        <div className="relative">
          <Search className="absolute top-2.5 left-3 size-4 text-[#a1a4b1]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search cards..."
            aria-label="Search cards"
            className="dark:border-border dark:bg-card h-9 w-52 rounded-lg border border-[#e5e6ec] bg-white pr-3 pl-9 text-sm outline-none focus:border-[#8175e9]"
          />
        </div>
      </div>
      {error && (
        <div
          role="alert"
          className="border-destructive/30 bg-destructive/10 text-destructive mb-4 rounded-lg border px-4 py-3 text-sm"
        >
          {error}
        </div>
      )}
      {loading ? (
        <div className="flex min-h-64 items-center justify-center">
          <Loader2 className="text-muted-foreground size-6 animate-spin" />
        </div>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-3">
          {columns.map((column) => {
            const columnCards = cards.filter(
              (card) =>
                card.status === column.status &&
                `${card.title} ${card.description || ""}`
                  .toLowerCase()
                  .includes(search.toLowerCase()),
            );
            return (
              <section
                key={column.status}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOver(column.status);
                }}
                onDragLeave={() => setOver(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragged) updateStatus(dragged, column.status);
                  setDragged(null);
                  setOver(null);
                }}
                className={cn(
                  "dark:border-border dark:bg-muted/40 min-h-[380px] rounded-xl border border-[#ececf2] bg-[#f1f2f6]/75 p-3",
                  over === column.status && "ring-2 ring-[#aaa2f4]",
                )}
              >
                <div className="flex items-center justify-between px-1 pt-1 pb-4">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "size-2.5 rounded-full",
                        colors[column.status],
                      )}
                    />
                    <h2 className="text-sm font-semibold">{column.title}</h2>
                    <span className="dark:bg-card rounded-md bg-white px-1.5 py-0.5 text-xs text-[#9296a4]">
                      {columnCards.length}
                    </span>
                  </div>
                  {column.status === "up_next" && (
                    <button
                      aria-label="Add card"
                      onClick={() => setCreating(true)}
                      className="rounded p-1 text-[#9296a4] hover:bg-white"
                    >
                      <Plus className="size-4" />
                    </button>
                  )}
                </div>
                <div className="space-y-3">
                  {columnCards.map((card) => (
                    <BoardCard
                      key={card._id}
                      card={card}
                      onOpen={() => setSelectedId(card._id)}
                      onDragStart={() => setDragged(card._id)}
                      onDragEnd={() => {
                        setDragged(null);
                        setOver(null);
                      }}
                    />
                  ))}
                  {!columnCards.length && (
                    <div className="dark:border-border rounded-lg border border-dashed border-[#dcdde6] px-4 py-8 text-center text-xs text-[#a1a4b1]">
                      {search ? "No matching cards" : "No cards here yet"}
                    </div>
                  )}
                  {column.status === "up_next" && (
                    <button
                      onClick={() => setCreating(true)}
                      className="dark:hover:bg-card flex w-full items-center gap-2 rounded-lg px-2 py-2 text-xs font-medium text-[#9296a4] hover:bg-white hover:text-[#6558e8]"
                    >
                      <Plus className="size-4" /> Add a card
                    </button>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
      {(creating || selected) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171729]/45 p-4"
          onClick={() => {
            setCreating(false);
            setSelectedId(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={creating ? "Create card" : "Card details"}
            onClick={(e) => e.stopPropagation()}
            className="dark:bg-card w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-[#9497a5] uppercase">
                {creating ? "New card" : "Card details"}
              </span>
              <button
                aria-label="Close"
                onClick={() => {
                  setCreating(false);
                  setSelectedId(null);
                }}
                className="text-muted-foreground hover:bg-muted rounded-md p-1"
              >
                <X className="size-5" />
              </button>
            </div>
            {creating ? (
              <form onSubmit={createCard} className="space-y-4">
                <div>
                  <label
                    htmlFor="card-title"
                    className="mb-1.5 block text-xs font-semibold"
                  >
                    Title
                  </label>
                  <Input
                    id="card-title"
                    placeholder="What needs to be done?"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="card-description"
                    className="mb-1.5 block text-xs font-semibold"
                  >
                    Description
                  </label>
                  <Textarea
                    id="card-description"
                    placeholder="Add a little more detail..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setCreating(false)}
                  >
                    Cancel
                  </Button>
                  <Button disabled={saving === "card"}>
                    {saving === "card" && (
                      <Loader2 className="size-4 animate-spin" />
                    )}{" "}
                    Create card
                  </Button>
                </div>
              </form>
            ) : (
              selected && (
                <div>
                  <h2 className="text-xl font-semibold">{selected.title}</h2>
                  <div className="mt-6 flex items-center gap-4">
                    <span className="text-muted-foreground w-20 text-xs">
                      Status
                    </span>
                    <select
                      aria-label="Card status"
                      value={selected.status}
                      disabled={saving === selected._id}
                      onChange={(e) =>
                        updateStatus(selected._id, e.target.value as CardStatus)
                      }
                      className="bg-background rounded-md border px-3 py-2 text-sm"
                    >
                      {columns.map((c) => (
                        <option key={c.status} value={c.status}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="mt-5 flex items-start gap-4">
                    <span className="text-muted-foreground w-20 shrink-0 text-xs">
                      Description
                    </span>
                    <p className="text-sm leading-6 whitespace-pre-wrap">
                      {selected.description || "No description provided."}
                    </p>
                  </div>
                  {selected.createdAt && (
                    <div className="text-muted-foreground mt-5 flex items-center gap-2 text-xs">
                      <CalendarDays className="size-4" /> Created{" "}
                      {new Date(selected.createdAt).toLocaleDateString()}
                    </div>
                  )}
                  <div className="mt-8 flex justify-end border-t pt-4">
                    <Button
                      variant="ghost"
                      className="text-destructive"
                      onClick={() => deleteCard(selected._id)}
                      disabled={saving === selected._id}
                    >
                      <Trash2 className="size-4" /> Delete card
                    </Button>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
