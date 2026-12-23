import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Link, NavLink, Navigate, Outlet, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight, BarChart3, Building2, Check, CircleHelp, ClipboardList, Clock3, Command,
  FolderKanban, LayoutGrid, ListTodo, Loader2, LogOut, Menu, MoreHorizontal, PanelLeftClose, PanelLeftOpen, Plus, Search,
  Pencil, Sparkles, Trash2, UserPlus, Users, X, Zap,
} from "lucide-react";
import { api, orgId, tokenStore, userFromStorage } from "./lib/api";
import { Avatar, Button, ConfirmModal, IconButton, Logo, Notice, Spinner, StatusBadge, ThemeContext, ThemeToggle, statuses } from "./App.jsx";

function AppShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobile, setMobile] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => localStorage.getItem("flowboard_sidebar_collapsed") === "true");

  useEffect(() => {
    localStorage.setItem("flowboard_sidebar_collapsed", String(sidebarCollapsed));
  }, [sidebarCollapsed]);

  const user = userFromStorage();
  const [accountName, setAccountName] = useState(user?.username || "Account");

  // Load fresh username if not cached
  useEffect(() => {
    if (user?.username) return;
    let active = true;
    api.currentUser().then(({ user: u }) => {
      if (!active) return;
      localStorage.setItem("flowboard_user", JSON.stringify(u));
      setAccountName(u.username || "Account");
    }).catch(() => {});
    return () => { active = false; };
  }, [user?.id, user?.username]);

  // Close mobile sidebar on route change
  useEffect(() => { setMobile(false); }, [location.pathname]);

  const logout = async () => {
    await api.logout().catch(() => {});
    navigate("/login");
  };

  // Keep the current organization selected when returning from a board.
  const orgFromBoardPath = location.pathname.match(/\/app\/organizations\/([^/]+)/)?.[1];
  const activeOrgId = orgFromBoardPath || new URLSearchParams(location.search).get("org") || localStorage.getItem("flowboard_selected_org");
  const peopleBoardsHref = activeOrgId ? `/app/organizations?org=${encodeURIComponent(activeOrgId)}` : "/app/organizations";

  // Build breadcrumb label
  const bcLabel = location.pathname.includes("boards/")
    ? "Board"
    : location.pathname === "/app"
      ? "Overview"
      : "Organizations";

  return (
    <div className={`app-shell${sidebarCollapsed ? " sidebar-collapsed" : ""}`}>
      {/* Mobile overlay */}
      {mobile && (
        <div
          className="sidebar-overlay"
          aria-hidden="true"
          onClick={() => setMobile(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={mobile ? "sidebar open" : "sidebar"}>
        <div className="sidebar-top">
          <Logo dark />
          <IconButton
            label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="sidebar-collapse-toggle"
            onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
          >
            {sidebarCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </IconButton>
          <IconButton label="Close menu" className="mobile-close" onClick={() => setMobile(false)}>
            <X size={18} />
          </IconButton>
        </div>

        <div className="workspace-switcher">
          <span className="workspace-symbol">F</span>
          <span><b>Flow Board</b><small>Personal workspace</small></span>
        </div>

        <nav className="side-nav">
          <NavLink to="/app" end><LayoutGrid size={17} /> Overview</NavLink>
          <NavLink to="/app/organizations"><Building2 size={17} /> Organizations</NavLink>
        </nav>

        <div className="side-label">Quick links</div>
        <Link className="side-mini-link" to={peopleBoardsHref}>
          <Users size={16} /> People &amp; boards <ArrowRight size={14} />
        </Link>
        <Link className="side-mini-link" to="/faq">
          <CircleHelp size={16} /> Help &amp; FAQ <ArrowRight size={14} />
        </Link>

        <div className="sidebar-bottom">
          <div className="user-chip">
            <span>
              <b>{accountName}</b>
              <small>Member</small>
            </span>
            <button type="button" className="signout-action" onClick={logout}>
              <LogOut size={15} />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="app-main">
        <header className="app-topbar">
          <IconButton label="Open menu" className="mobile-menu" onClick={() => setMobile(true)}>
            <Menu size={20} />
          </IconButton>

          <div className="breadcrumbs">
            <span>Workspace</span>
            <span>/</span>
            <b>{bcLabel}</b>
          </div>

          <div className="top-actions">
            <button
              className="search-chip"
              onClick={() => navigate("/app/organizations")}
              aria-label="Browse organizations"
            >
              <Search size={15} />
              <span>Organizations</span>
              <kbd>⌘K</kbd>
            </button>

            <ThemeToggle />


          </div>
        </header>

        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function RequireAuth() {
  return tokenStore.get() ? <AppShell /> : <Navigate to="/login" replace />;
}

// ─── Workspace overview ────────────────────────────────────
function WorkspaceOverview() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ open: 0, done: 0, members: 0, organizations: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const dateLabel = new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(new Date());
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { summary } = await api.dashboardSummary();
        if (active) setStats(summary);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  return (
    <div className="overview-page">
      <div className="app-page-head">
        <div>
          <span className="eyebrow">{dateLabel}</span>
          <h1>{greeting}<span className="title-accent">.</span></h1>
          <p className="muted">A quiet place to see what deserves your attention.</p>
        </div>
        <Button onClick={() => navigate("/app/organizations?create=1")}>
          <Plus size={17} /> New organization
        </Button>
      </div>

      {error && <Notice tone="error">Some workspace stats could not be loaded.</Notice>}

      <div className="overview-grid">
        <div className="overview-main">
          <div className="pulse-card">
            <div className="pulse-copy">
              <span className="eyebrow">Your momentum</span>
              <h2>Keep the good work<br /><em>moving forward.</em></h2>
              <p>
                {stats.organizations
                  ? `${stats.organizations} ${stats.organizations === 1 ? "organization" : "organizations"} ready when you are.`
                  : "Create a workspace to give your work a home."}
              </p>
              <Link to="/app/organizations" className="btn btn-ink">
                Go to workspace <ArrowRight size={15} />
              </Link>
            </div>
            <div className="pulse-visual">
              <div className="pulse-ring ring-a" />
              <div className="pulse-ring ring-b" />
              <div className="pulse-core"><Sparkles size={25} /></div>
              <span>in motion</span>
            </div>
          </div>

          <div className="quick-grid">
            <QuickStat icon={<ListTodo />} label="Open cards"  value={loading ? "…" : stats.open}    copy="Across your boards" />
            <QuickStat icon={<Check />}    label="Completed"   value={loading ? "…" : stats.done}    copy="Keep the streak" />
            <QuickStat icon={<Users />}    label="Teammates"   value={loading ? "…" : stats.members} copy="Across your organizations" />
          </div>
          <WorkStatusChart open={stats.open} done={stats.done} loading={loading} />
        </div>

        <div className="overview-side">
          <div className="side-card">
            <div className="card-title"><span>Shortcuts</span><Command size={16} /></div>
            <Link to="/app/organizations?create=1"><Plus size={16} /> Create an organization <ArrowRight size={14} /></Link>
            <Link to="/app/organizations"><FolderKanban size={16} /> Browse boards <ArrowRight size={14} /></Link>
            <Link to="/faq"><CircleHelp size={16} /> Read the quick guide <ArrowRight size={14} /></Link>
          </div>
          <div className="side-card note-card">
            <div className="note-icon"><Zap size={17} /></div>
            <div>
              <b>Small steps count.</b>
              <p>Pick one card. Move it one column. Let momentum do the rest.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function WorkStatusChart({ open, done, loading }) {
  const total = open + done;
  const donePercent = total ? Math.round((done / total) * 100) : 0;
  const openPercent = total ? 100 - donePercent : 0;

  return (
    <section className="work-status-chart" aria-labelledby="work-status-title">
      <div className="work-chart-heading">
        <div>
          <span className="eyebrow">A clear view of your work</span>
          <h2 id="work-status-title">Card status</h2>
        </div>
        <span className="work-chart-total">{loading ? "Loading…" : `${total} total`}</span>
      </div>
      <div className="work-chart-body" role="img" aria-label={loading ? "Loading card status graph" : `${open} open cards and ${done} completed cards`}>
        <div className="work-chart-bars">
          <div className="work-chart-row">
            <span>Open</span>
            <div className="work-chart-track"><i className="work-chart-open" style={{ width: `${openPercent}%` }} /></div>
            <b>{loading ? "—" : open}</b>
          </div>
          <div className="work-chart-row">
            <span>Completed</span>
            <div className="work-chart-track"><i className="work-chart-done" style={{ width: `${donePercent}%` }} /></div>
            <b>{loading ? "—" : done}</b>
          </div>
        </div>
        <div className="work-chart-ring" style={{ "--done-share": `${donePercent}%` }}>
          <div><strong>{loading ? "—" : `${donePercent}%`}</strong><span>complete</span></div>
        </div>
      </div>
      {!loading && total === 0 && <p className="work-chart-empty">Create a board and add cards to see your progress here.</p>}
    </section>
  );
}

function QuickStat({ icon, label, value, copy }) {
  return (
    <div className="quick-stat">
      <span className="stat-icon">{icon}</span>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{copy}</small>
      </div>
    </div>
  );
}

// ─── Organizations page ────────────────────────────────────
function OrganizationsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [orgs, setOrgs] = useState([]);
  const [selected, setSelected] = useState("");
  const [members, setMembers] = useState([]);
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [modal, setModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(null); // { type, id, name }

  useEffect(() => { if (modal) setError(""); }, [modal]);

  const current = orgs.find((o) => orgId(o) === selected) || orgs[0];

  const load = useCallback(async (preferred) => {
    setLoading(true);
    setError("");
    setMembers([]);
    setBoards([]);
    try {
      const data = await api.organizations();
      const list = data.orgs || [];
      const active = list.find((o) => orgId(o) === preferred) ? preferred : orgId(list[0]);
      setOrgs(list);
      setSelected(active);
      if (active) {
        localStorage.setItem("flowboard_selected_org", active);
        const [md, bd] = await Promise.all([api.members(active), api.boards(active)]);
        setMembers(md.members || []);
        setBoards(bd.boards || []);
        return (bd.boards || []).length;
      }
      return 0;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const preferred = new URLSearchParams(location.search).get("org") || localStorage.getItem("flowboard_selected_org");
    load(preferred || undefined);
  }, [load, location.search]);

  useEffect(() => {
    if (new URLSearchParams(location.search).get("create") === "1") {
      setModal("org");
      navigate(location.pathname, { replace: true });
    }
  }, [location.pathname, location.search, navigate]);

  const createOrg = async (payload) => {
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const data = await api.createOrganization(payload);
      const boardCount = await load(orgId(data.org));
      setSuccess(`“${data.org?.orgName || payload.orgName}” is ready.`);
      setModal(boardCount === 0 ? "board" : null);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const updateOrg = async (payload) => {
    setSaving(true);
    setError("");
    try {
      const data = await api.updateOrganization(selected, payload);
      setModal(null);
      setSuccess(`“${data.org?.orgName || payload.orgName}” was updated.`);
      await load(selected);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const deleteOrg = async (id) => {
    setSaving(true);
    setError("");
    try {
      await api.deleteOrganization(id);
      localStorage.removeItem("flowboard_selected_org");
      setConfirm(null);
      setSuccess("Organization, boards, and cards deleted.");
      await load();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const createBoard = async (payload) => {
    setSaving(true);
    setError("");
    try {
      const data = await api.createBoard(selected, payload);
      setModal(null);
      setSuccess(`Board “${data.board?.name || payload.name}” is ready.`);
      await load(selected);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const invite = async (payload) => {
    setSaving(true);
    try {
      await api.invite(selected, payload.username);
      setModal(null);
      await load(selected);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const currentUserId = userFromStorage()?.id;
  const canManage = members.some(
    (m) => String(m.userId?._id || m.userId) === String(currentUserId) && m.role === "admin"
  );

  const deleteBoard = async (id) => {
    try { await api.deleteBoard(id); await load(selected); }
    catch (err) { setError(err.message); }
    finally { setConfirm(null); }
  };

  const removeMember = async (member) => {
    const id = member.userId?._id || member.userId;
    try { await api.removeMember(selected, id); await load(selected); }
    catch (err) { setError(err.message); }
    finally { setConfirm(null); }
  };

  return (
    <div className="workspace-page">
      <div className="app-page-head">
        <div>
          <span className="eyebrow">Your workspace</span>
          <h1>Organizations<span className="title-accent">.</span></h1>
          <p className="muted">Everything your team is moving forward, in one place.</p>
        </div>
        <div className="head-actions">
          {canManage && (
            <Button variant="secondary" onClick={() => setModal("invite")} disabled={!current}>
              <UserPlus size={16} /> Add member
            </Button>
          )}
          <Button onClick={() => setModal("org")}>
            <Plus size={17} /> New organization
          </Button>
        </div>
      </div>

      {error && !modal && <Notice onClose={() => setError("")}>{error}</Notice>}
      {success && !modal && <Notice tone="success" onClose={() => setSuccess("")}>{success}</Notice>}

      {loading ? (
        <div className="loading-state"><Spinner /><span>Loading your workspace…</span></div>
      ) : orgs.length === 0 ? (
        <EmptyWorkspace onCreate={() => setModal("org")} />
      ) : (
        <>
          <div className="org-tabs" role="group" aria-label="Organizations">
            {orgs.map((org) => (
              <button
                type="button"
                key={orgId(org)}
                aria-pressed={orgId(org) === selected}
                className={orgId(org) === selected ? "active" : ""}
                onClick={() => load(orgId(org))}
              >
                <span className="org-tab-icon">{org.orgName?.slice(0, 1)}</span>
                {org.orgName}
              </button>
            ))}
            <button type="button" className="add-tab" aria-label="Create organization" title="Create organization" onClick={() => setModal("org")}>
              <Plus size={15} />
            </button>
          </div>

          <div className="org-layout">
            <section>
              <div className="org-intro">
                <div>
                  <span className="eyebrow">Selected organization</span>
                  <h2>{current?.orgName}</h2>
                  <p>{current?.description || "A shared space for focused work."}</p>
                </div>
                <div className="org-intro-actions">
                  <div className="org-metrics">
                    <span><b>{boards.length}</b>Boards</span>
                    <span><b>{members.length}</b>Members</span>
                  </div>
                  {canManage && (
                    <div className="org-manage-actions">
                      <Button variant="secondary" onClick={() => setModal("edit-org")}>
                        <Pencil size={15} /> Edit
                      </Button>
                      <Button variant="danger" onClick={() => setConfirm({ type: "org", id: selected, name: current?.orgName })}>
                        <Trash2 size={15} /> Delete organization
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              <div className="section-line">
                <h3>Boards <span>{boards.length}</span></h3>
                <Button variant="ghost" onClick={() => setModal("board")}>
                  <Plus size={15} /> Add board
                </Button>
              </div>

              {boards.length ? (
                <div className="board-list">
                  {boards.map((board, i) => (
                    <div className="board-row" key={board._id}>
                      <Link className="board-row-main" to={`/app/organizations/${selected}/boards/${board._id}`}>
                        <span className={`board-color color-${i % 4}`}><FolderKanban size={18} /></span>
                        <span className="board-info">
                          <b>{board.name}</b>
                          <small>{board.description || "No description yet"}</small>
                        </span>
                        <span className="board-arrow"><ArrowRight size={17} /></span>
                      </Link>
                      {canManage && (
                        <IconButton
                          label={`Delete ${board.name}`}
                          className="icon-button--danger"
                          onClick={() => setConfirm({ type: "board", id: board._id, name: board.name })}
                        >
                          <Trash2 size={15} />
                        </IconButton>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyInline
                  icon={<ClipboardList />}
                  title="No boards yet"
                  copy="Create a board for a project, sprint, or team ritual."
                  action={<Button onClick={() => setModal("board")}><Plus size={15} /> Create board</Button>}
                />
              )}
            </section>

            <aside className="members-card">
              <div className="card-title">
                <span>People in {current?.orgName}</span>
                <Users size={17} />
              </div>
              {members.length ? (
                <div className="member-list">
                  {members.map((m) => {
                    const name = m.userId?.username || m.username || "Member";
                    return (
                      <div className="member-row" key={m._id}>
                        <Avatar name={name} />
                        <span>
                          <b>{name}</b>
                          <small>{m.role === "admin" ? "Administrator" : "Member"}</small>
                        </span>
                        <span className="member-role">{m.role}</span>
                        {canManage && String(m.userId?._id || m.userId) !== String(currentUserId) && (
                          <IconButton
                            label={`Remove ${name}`}
                            className="icon-button--danger"
                            onClick={() => setConfirm({ type: "member", member: m, name })}
                          >
                            <Trash2 size={14} />
                          </IconButton>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="muted" style={{ fontSize: 12, lineHeight: 1.6, margin: "12px 0 16px" }}>
                  Add an existing account to collaborate in this organization.
                </p>
              )}
              {canManage && (
                <Button variant="secondary" className="full-width" onClick={() => setModal("invite")}>
                  <UserPlus size={15} /> Add a member
                </Button>
              )}
            </aside>
          </div>
        </>
      )}

      {modal && (
        <Modal
          key={modal}
          title={modal === "org" ? "Create organization" : modal === "edit-org" ? "Edit organization" : modal === "board" ? "Create board" : "Add a member"}
          onClose={() => { setModal(null); setError(""); }}
        >
          <FormModal
            type={modal}
            initialValue={modal === "edit-org" ? current : null}
            onSubmit={modal === "org" ? createOrg : modal === "edit-org" ? updateOrg : modal === "board" ? createBoard : invite}
            saving={saving}
            error={error}
            onCancel={() => { setModal(null); setError(""); }}
          />
        </Modal>
      )}

      {confirm?.type === "board" && (
        <ConfirmModal
          title="Delete board"
          body={`"${confirm.name}" and all its cards will be permanently deleted.`}
          confirmLabel="Delete board"
          danger
          onConfirm={() => deleteBoard(confirm.id)}
          onCancel={() => setConfirm(null)}
        />
      )}
      {confirm?.type === "org" && (
        <ConfirmModal
          title="Delete organization"
          body={`“${confirm.name}”, all its boards, and every card in those boards will be permanently deleted. This cannot be undone.`}
          confirmLabel="Delete organization"
          danger
          onConfirm={() => deleteOrg(confirm.id)}
          onCancel={() => setConfirm(null)}
        />
      )}
      {confirm?.type === "member" && (
        <ConfirmModal
          title="Remove member"
          body={`${confirm.name} will lose access to this organization.`}
          confirmLabel="Remove"
          danger
          onConfirm={() => removeMember(confirm.member)}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}

function EmptyWorkspace({ onCreate }) {
  return (
    <div className="empty-workspace">
      <div className="empty-orb"><Building2 size={28} /></div>
      <h2>Start with a shared space.</h2>
      <p>Organizations bring your people and boards together. Create one to give the work a home.</p>
      <Button onClick={onCreate}><Plus size={17} /> Create your first organization</Button>
    </div>
  );
}

function EmptyInline({ icon, title, copy, action }) {
  return (
    <div className="empty-inline">
      <span>{icon}</span>
      <b>{title}</b>
      <p>{copy}</p>
      {action}
    </div>
  );
}

function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3 id="modal-title">{title}</h3>
          <IconButton label="Close dialog" onClick={onClose}><X size={18} /></IconButton>
        </div>
        {children}
      </div>
    </div>
  );
}

function FormModal({ type, onSubmit, saving, error, onCancel, initialValue }) {
  const field = type === "invite" ? "username" : type === "org" || type === "edit-org" ? "orgName" : type === "card" ? "title" : "name";
  const [form, setForm] = useState(type === "invite" ? { username: "" } : { [field]: initialValue?.[field] || "", description: initialValue?.description || "" });
  const update = (key, val) => setForm({ ...form, [key]: val });

  return (
    <form className="modal-form" onSubmit={(e) => { e.preventDefault(); onSubmit(form); }}>
      {type === "invite" && (
        <p className="modal-help">Add someone who already has a Flow Board account using their username.</p>
      )}
      {error && <Notice>{error}</Notice>}
      <label>
        {type === "invite" ? "Username" : type === "card" ? "Title" : "Name"}
        <input
          required autoFocus
          value={form[field] || ""}
          onChange={(e) => update(field, e.target.value)}
          placeholder={type === "invite" ? "teammate" : type === "org" || type === "edit-org" ? "Design team" : type === "card" ? "Prepare launch checklist" : "Website refresh"}
        />
      </label>
      {type !== "invite" && (
        <label>
          Description
          <textarea
            rows="3"
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            placeholder="What is this space for?"
          />
        </label>
      )}
      <div className="modal-actions">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" disabled={saving} aria-busy={saving}>
          {saving
            ? <><Spinner /> Saving…</>
            : <><Check size={16} /> {type === "invite" ? "Add member" : type === "card" ? "Create card" : type === "org" ? "Create organization" : type === "edit-org" ? "Save changes" : "Create board"}</>
          }
        </Button>
      </div>
    </form>
  );
}

// ─── Board page ────────────────────────────────────────────
function BoardPage() {
  const { orgId: organizationId, boardId } = useParams();
  const [org, setOrg] = useState(null);
  const [boards, setBoards] = useState([]);
  const [cards, setCards] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(false);
  const [dragging, setDragging] = useState(null);
  const [view, setView] = useState("board");
  const [search, setSearch] = useState("");
  const [savingCard, setSavingCard] = useState(false);
  const [shareMessage, setShareMessage] = useState("");
  const [confirm, setConfirm] = useState(null);

  const board = boards.find((b) => b._id === boardId);
  const matchingCards = cards.filter((c) =>
    `${c.title} ${c.description || ""}`.toLowerCase().includes(search.trim().toLowerCase())
  );

  useEffect(() => { if (modal) setError(""); }, [modal]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [orgData, boardsData, cardsData, memberData] = await Promise.all([
        api.organization(organizationId),
        api.boards(organizationId),
        api.cards(boardId),
        api.members(organizationId),
      ]);
      const userId = userFromStorage()?.id;
      setOrg(orgData.org);
      setBoards(boardsData.boards || []);
      setCards(cardsData.cards || []);
      setIsAdmin((memberData.members || []).some(
        (m) => String(m.userId?._id || m.userId) === String(userId) && m.role === "admin"
      ));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [organizationId, boardId]);

  useEffect(() => { load(); }, [load]);

  const moveCard = async (id, status) => {
    setCards((cur) => cur.map((c) => c._id === id ? { ...c, status } : c));
    try { await api.updateCard(id, status); }
    catch (err) { setError(err.message); load(); }
  };

  const createCard = async (payload) => {
    setSavingCard(true);
    try { await api.createCard(boardId, payload); setModal(false); await load(); }
    catch (err) { setError(err.message); }
    finally { setSavingCard(false); }
  };

  const deleteCard = async (id) => {
    try { await api.deleteCard(id); await load(); }
    catch (err) { setError(err.message); }
    finally { setConfirm(null); }
  };

  const shareBoard = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareMessage("Board link copied to clipboard.");
      window.setTimeout(() => setShareMessage(""), 2800);
    } catch {
      setError("Your browser could not copy the board link.");
    }
  };

  return (
    <div className="board-page">
      {loading ? (
        <div className="loading-state"><Spinner /><span>Loading board…</span></div>
      ) : (
        <>
          <div className="board-head">
            <div>
              <Link className="crumb-link" to="/app/organizations">
                <ArrowRight className="back-arrow" size={14} /> {org?.orgName || "Organization"}
              </Link>
              <h1>{board?.name || "Board"}<span className="title-accent">.</span></h1>
              <p className="muted">{board?.description || "Keep the next move visible."}</p>
            </div>
            <div className="board-actions">
              <Button variant="secondary" onClick={shareBoard}><Users size={16} /> Copy link</Button>
              <Button onClick={() => { setError(""); setModal(true); }}><Plus size={17} /> Add card</Button>
            </div>
          </div>

          {shareMessage && <div className="app-toast" role="status"><Check size={15} />{shareMessage}</div>}
          {error && !modal && <Notice onClose={() => setError("")}>{error}</Notice>}

          <div className="board-toolbar">
            <div className="board-meta">
              <span><ListTodo size={15} /> {cards.length} {cards.length === 1 ? "card" : "cards"}</span>
              <span><Check size={15} /> {cards.filter((c) => c.status === "done").length} complete</span>
            </div>
            <div className="board-view" role="group" aria-label="Board display">
              <button type="button" className={view === "board" ? "active" : ""} aria-pressed={view === "board"} onClick={() => setView("board")}>
                <LayoutGrid size={15} /> Board
              </button>
              <button type="button" className={view === "list"  ? "active" : ""} aria-pressed={view === "list"}  onClick={() => setView("list")}>
                <ListTodo size={15} /> List
              </button>
            </div>
          </div>

          <div className="board-search">
            <Search size={16} />
            <input
              aria-label="Search cards"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Find a card by title or detail"
            />
            {search && <IconButton label="Clear search" onClick={() => setSearch("")}><X size={15} /></IconButton>}
          </div>

          {view === "board" ? (
            <div className="kanban">
              {statuses.map((status) => {
                const cols = matchingCards.filter((c) => c.status === status.key);
                return (
                  <section
                    key={status.key}
                    className={`kanban-column ${status.accent}`}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => dragging && moveCard(dragging, status.key)}
                  >
                    <div className="column-head">
                      <div>
                        <span className="column-dot" />
                        <h2>{status.label}</h2>
                        <span className="count">{cols.length}</span>
                      </div>
                      <IconButton label={`Add card to ${status.label}`} onClick={() => { setError(""); setModal(true); }}>
                        <Plus size={16} />
                      </IconButton>
                    </div>
                    <p className="column-hint">{status.hint}</p>
                    <div className="card-stack">
                      {cols.map((card) => (
                        <TaskCard
                          key={card._id}
                          card={card}
                          onDragStart={() => setDragging(card._id)}
                          onMove={moveCard}
                          onDelete={(id) => setConfirm({ id, name: card.title })}
                          canDelete={isAdmin}
                        />
                      ))}
                    </div>
                    {status.key === "up_next" && (
                      <button type="button" className="add-card-ghost" onClick={() => { setError(""); setModal(true); }}>
                        <Plus size={15} /> Add a card
                      </button>
                    )}
                  </section>
                );
              })}
            </div>
          ) : matchingCards.length ? (
            <div className="board-card-list">
              {matchingCards.map((card) => (
                <TaskCard
                  key={card._id}
                  card={card}
                  onDragStart={() => setDragging(card._id)}
                  onMove={moveCard}
                  onDelete={(id) => setConfirm({ id, name: card.title })}
                  canDelete={isAdmin}
                />
              ))}
            </div>
          ) : (
            <EmptyInline
              icon={<ClipboardList />}
              title={cards.length ? "No cards match that search" : "No cards yet"}
              copy={cards.length ? "Try another title or detail, or clear your search." : "Add a card to start moving work."}
              action={
                cards.length
                  ? <Button variant="secondary" onClick={() => setSearch("")}>Clear search</Button>
                  : <Button onClick={() => { setError(""); setModal(true); }}><Plus size={15} /> Add a card</Button>
              }
            />
          )}
        </>
      )}

      {modal && (
        <Modal title="Add a card" onClose={() => { setModal(false); setError(""); }}>
          <FormModal type="card" onSubmit={createCard} saving={savingCard} error={error} onCancel={() => { setModal(false); setError(""); }} />
        </Modal>
      )}

      {confirm && (
        <ConfirmModal
          title="Delete card"
          body={`"${confirm.name}" will be permanently deleted.`}
          confirmLabel="Delete card"
          danger
          onConfirm={() => deleteCard(confirm.id)}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}

function TaskCard({ card, onDragStart, onMove, onDelete, canDelete = false }) {
  const [menu, setMenu] = useState(false);
  const menuRef = useRef(null);

  // Close popover on outside click
  useEffect(() => {
    if (!menu) return;
    const handler = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenu(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [menu]);

  return (
    <article
      className="task-card"
      draggable
      onDragStart={onDragStart}
      onDragEnd={() => {}}
    >
      <div className="task-top">
        <StatusBadge status={card.status} />
        {canDelete && (
          <div className="task-menu" ref={menuRef}>
            <IconButton label="Card actions" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
              <MoreHorizontal size={16} />
            </IconButton>
            {menu && (
              <div className="task-popover">
                {statuses.map((s) => (
                  <button
                    key={s.key}
                    onClick={() => { onMove(card._id, s.key); setMenu(false); }}
                    className={`task-popover-move${card.status === s.key ? " current" : ""}`}
                  >
                    <span className={`popover-dot ${s.accent}`} /> {s.label}
                  </button>
                ))}
                <div className="task-popover-divider" />
                <button className="task-popover-delete" onClick={() => { onDelete(card._id); setMenu(false); }}>
                  <Trash2 size={13} /> Delete card
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      <h3>{card.title}</h3>
      {card.description && <p>{card.description}</p>}
      <div className="task-footer">
        <span className="task-date">
          <Clock3 size={12} />
          {card.createdAt
            ? new Date(card.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })
            : "Recently"}
        </span>
        {!canDelete && (
          <select
            aria-label="Move card"
            value={card.status}
            onChange={(e) => onMove(card._id, e.target.value)}
          >
            <option value="up_next">Up next</option>
            <option value="in_progress">In progress</option>
            <option value="done">Done</option>
          </select>
        )}
      </div>
    </article>
  );
}


export default function PrivateRouteGroup() {
  return (
    <Routes>
      <Route element={<RequireAuth />}>
        <Route index element={<WorkspaceOverview />} />
        <Route path="organizations" element={<OrganizationsPage />} />
        <Route path="organizations/:orgId/boards/:boardId" element={<BoardPage />} />
      </Route>
    </Routes>
  );
}
