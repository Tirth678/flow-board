"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  ArrowRight,
  Building2,
  ClipboardList,
  Loader2,
  Plus,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Board, Organization, OrgMember, flowApi, getOrgId } from "@/lib/api";

type WorkspaceState = {
  organizations: Organization[];
  selectedOrgId: string;
  org?: Organization;
  members: OrgMember[];
  boards: Board[];
};

function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Building2;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-background flex min-h-48 flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
      <Icon className="text-muted-foreground mb-3 size-8" />
      <h3 className="font-display text-lg font-semibold">{title}</h3>
      <p className="text-muted-foreground mt-1 max-w-md text-sm">
        {description}
      </p>
    </div>
  );
}

export function OrganizationsPage() {
  const router = useRouter();
  const [state, setState] = useState<WorkspaceState>({
    organizations: [],
    selectedOrgId: "",
    members: [],
    boards: [],
  });
  const [orgName, setOrgName] = useState("");
  const [orgDescription, setOrgDescription] = useState("");
  const [boardName, setBoardName] = useState("");
  const [boardDescription, setBoardDescription] = useState("");
  const [inviteUsername, setInviteUsername] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(
    async (preferredOrgId?: string) => {
      if (!flowApi.token) {
        router.push("/login");
        return;
      }

      setError("");
      setLoading(true);
      try {
        const orgResponse = await flowApi.listOrganizations();
        const organizations = orgResponse.orgs || [];
        const selectedOrgId =
          preferredOrgId || getOrgId(organizations[0] || {});
        let org = organizations.find(
          (item) => getOrgId(item) === selectedOrgId,
        );
        let members: OrgMember[] = [];
        let boards: Board[] = [];

        if (selectedOrgId) {
          const [orgDetail, membersResponse, boardsResponse] =
            await Promise.all([
              flowApi.getOrganization(selectedOrgId),
              flowApi.listMembers(selectedOrgId).catch(() => ({ members: [] })),
              flowApi.listBoards(selectedOrgId).catch(() => ({ boards: [] })),
            ]);
          org = orgDetail.org;
          members = membersResponse.members || [];
          boards = boardsResponse.boards || [];
        }

        setState({ organizations, selectedOrgId, org, members, boards });
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load workspace",
        );
      } finally {
        setLoading(false);
      }
    },
    [router],
  );

  useEffect(() => {
    load();
  }, [load]);

  const createOrg = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving("org");
    setError("");
    try {
      const response = await flowApi.createOrganization({
        orgName,
        description: orgDescription,
      });
      setOrgName("");
      setOrgDescription("");
      await load(getOrgId(response.org));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create organization",
      );
    } finally {
      setSaving("");
    }
  };

  const createBoard = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!state.selectedOrgId) return;
    setSaving("board");
    setError("");
    try {
      await flowApi.createBoard(state.selectedOrgId, {
        name: boardName,
        description: boardDescription,
      });
      setBoardName("");
      setBoardDescription("");
      await load(state.selectedOrgId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create board");
    } finally {
      setSaving("");
    }
  };

  const inviteMember = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!state.selectedOrgId) return;
    setSaving("invite");
    setError("");
    try {
      await flowApi.inviteMember(state.selectedOrgId, inviteUsername);
      setInviteUsername("");
      await load(state.selectedOrgId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to invite member");
    } finally {
      setSaving("");
    }
  };

  const removeMember = async (member: OrgMember) => {
    if (!state.selectedOrgId) return;
    const userId =
      typeof member.userId === "string" ? member.userId : member.userId._id;
    setSaving(userId);
    try {
      await flowApi.removeMember(state.selectedOrgId, userId);
      await load(state.selectedOrgId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to remove member");
    } finally {
      setSaving("");
    }
  };

  const deleteBoard = async (boardId: string) => {
    setSaving(boardId);
    try {
      await flowApi.deleteBoard(boardId);
      await load(state.selectedOrgId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete board");
    } finally {
      setSaving("");
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-muted-foreground text-sm font-medium">Workspace</p>
          <h1 className="font-display text-3xl font-semibold tracking-tight">
            Organizations and boards
          </h1>
        </div>
        {state.organizations.length > 0 ? (
          <select
            className="bg-background h-10 rounded-md border px-3 text-sm"
            value={state.selectedOrgId}
            onChange={(event) => load(event.target.value)}
          >
            {state.organizations.map((org) => (
              <option key={getOrgId(org)} value={getOrgId(org)}>
                {org.orgName}
              </option>
            ))}
          </select>
        ) : null}
      </div>

      {error ? (
        <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border px-4 py-3 text-sm">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="flex min-h-96 items-center justify-center">
          <Loader2 className="text-muted-foreground size-8 animate-spin" />
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
          <div className="space-y-6">
            {state.org ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <Building2 className="size-5" />
                    {state.org.orgName}
                  </CardTitle>
                  <CardDescription>{state.org.description}</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-3">
                  <div className="bg-muted/30 rounded-lg border p-4">
                    <p className="text-2xl font-semibold">
                      {state.boards.length}
                    </p>
                    <p className="text-muted-foreground text-sm">Boards</p>
                  </div>
                  <div className="bg-muted/30 rounded-lg border p-4">
                    <p className="text-2xl font-semibold">
                      {state.members.length}
                    </p>
                    <p className="text-muted-foreground text-sm">Members</p>
                  </div>
                  <div className="bg-muted/30 rounded-lg border p-4">
                    <p className="text-2xl font-semibold">3</p>
                    <p className="text-muted-foreground text-sm">Task stages</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <EmptyState
                icon={Building2}
                title="Create your first organization"
                description="Organizations hold your team members and boards. Start here, then add boards for projects or workflows."
              />
            )}

            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold">Boards</h2>
              </div>
              {state.boards.length ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {state.boards.map((board) => (
                    <Card key={board._id} className="overflow-hidden">
                      <CardHeader>
                        <CardTitle>{board.name}</CardTitle>
                        <CardDescription>
                          {board.description || "No description yet"}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="flex items-center justify-between">
                        <Button asChild>
                          <Link
                            href={`/app/organizations/${state.selectedOrgId}/boards/${board._id}`}
                          >
                            Open board
                            <ArrowRight className="size-4" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Delete board"
                          onClick={() => deleteBoard(board._id)}
                          disabled={saving === board._id}
                        >
                          {saving === board._id ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <Trash2 className="size-4" />
                          )}
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={ClipboardList}
                  title="No boards yet"
                  description="Create a board for a sprint, department, product roadmap, or daily team to-do list."
                />
              )}
            </section>
          </div>

          <aside className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Create organization</CardTitle>
              </CardHeader>
              <CardContent>
                <form className="space-y-3" onSubmit={createOrg}>
                  <Input
                    placeholder="Organization name"
                    value={orgName}
                    onChange={(event) => setOrgName(event.target.value)}
                    required
                  />
                  <Textarea
                    placeholder="What does this team manage?"
                    value={orgDescription}
                    onChange={(event) => setOrgDescription(event.target.value)}
                    required
                  />
                  <Button className="w-full" disabled={saving === "org"}>
                    {saving === "org" ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Plus className="size-4" />
                    )}
                    Create organization
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Create board</CardTitle>
                <CardDescription>
                  Boards belong to the selected organization.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form className="space-y-3" onSubmit={createBoard}>
                  <Input
                    placeholder="Board name"
                    value={boardName}
                    onChange={(event) => setBoardName(event.target.value)}
                    required
                    disabled={!state.selectedOrgId}
                  />
                  <Textarea
                    placeholder="Board description"
                    value={boardDescription}
                    onChange={(event) =>
                      setBoardDescription(event.target.value)
                    }
                    disabled={!state.selectedOrgId}
                  />
                  <Button
                    className="w-full"
                    disabled={!state.selectedOrgId || saving === "board"}
                  >
                    {saving === "board" ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Plus className="size-4" />
                    )}
                    Create board
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="size-4" />
                  Members
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <form className="flex gap-2" onSubmit={inviteMember}>
                  <Input
                    placeholder="Username"
                    value={inviteUsername}
                    onChange={(event) => setInviteUsername(event.target.value)}
                    disabled={!state.selectedOrgId}
                  />
                  <Button
                    size="icon"
                    disabled={!state.selectedOrgId || saving === "invite"}
                  >
                    {saving === "invite" ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <UserPlus className="size-4" />
                    )}
                  </Button>
                </form>
                <div className="space-y-2">
                  {state.members.map((member) => {
                    const user =
                      typeof member.userId === "string"
                        ? {
                            _id: member.userId,
                            username: member.username || "Member",
                            email: "",
                          }
                        : member.userId;
                    return (
                      <div
                        key={member._id}
                        className="flex items-center justify-between rounded-md border p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {user.username}
                          </p>
                          <p className="text-muted-foreground truncate text-xs">
                            {user.email || member.role}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => removeMember(member)}
                          disabled={saving === user._id}
                        >
                          {saving === user._id ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <Trash2 className="size-4" />
                          )}
                        </Button>
                      </div>
                    );
                  })}
                  {!state.members.length ? (
                    <p className="text-muted-foreground text-sm">
                      No members listed yet.
                    </p>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>
      )}
    </div>
  );
}
