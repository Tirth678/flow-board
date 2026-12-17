import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Link, NavLink, Navigate, Outlet, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight, BarChart3, Building2, Check, ChevronDown, CircleHelp, ClipboardList, Clock3, Command,
  FolderKanban, LayoutGrid, ListTodo, Loader2, LogOut, Menu, Moon, MoreHorizontal, Plus, Search,
  Eye, EyeOff, Sparkles, Sun, Trash2, User, UserPlus, Users, X, Zap,
} from "lucide-react";
import { api, orgId, tokenStore, userFromStorage } from "./lib/api";
import { RuixenGradientFooter } from "@/components/ui/ruixen-gradient-footer";

// ─── Status config ─────────────────────────────────────────
const statuses = [
  { key: "up_next",     label: "Up next",     accent: "amber", hint: "Queued for the team" },
  { key: "in_progress", label: "In progress", accent: "blue",  hint: "Work happening now"  },
  { key: "done",        label: "Done",         accent: "green", hint: "Shipped and complete" },
];

const STATUS_META = {
  up_next:     { label: "Up next",     bg: "#fff4e0", color: "#a3620a" },
  in_progress: { label: "In progress", bg: "#e8eeff", color: "#3250c8" },
  done:        { label: "Done",         bg: "#e3f7ee", color: "#1f7a4a" },
};

// ─── Theme ─────────────────────────────────────────────────
const ThemeContext = createContext({ theme: "light", toggle: () => {} });

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem("flowboard_theme") || "light");
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("flowboard_theme", theme);
  }, [theme]);
  return (
    <ThemeContext.Provider value={{ theme, toggle: () => setTheme((t) => (t === "light" ? "dark" : "light")) }}>
      {children}
    </ThemeContext.Provider>
  );
}

function ThemeToggle() {
  const { theme, toggle } = useContext(ThemeContext);
  return (
    <IconButton label={`Switch to ${theme === "light" ? "dark" : "light"} mode`} onClick={toggle}>
      {theme === "light" ? <Moon size={17} /> : <Sun size={17} />}
    </IconButton>
  );
}

// ─── Primitives ────────────────────────────────────────────
function Logo({ dark = false }) {
  return (
    <Link to="/" className={`brand ${dark ? "brand-dark" : ""}`}>
      <span className="brand-mark"><span /></span>
      <span>flow<span className="brand-dot">.</span>board</span>
    </Link>
  );
}

function Button({ children, variant = "primary", className = "", type = "button", ...props }) {
  return (
    <button type={type} className={`btn btn-${variant} ${className}`} {...props}>
      {children}
    </button>
  );
}

function IconButton({ label, children, type = "button", className = "", ...props }) {
  return (
    <button type={type} className={`icon-button ${className}`} aria-label={label} title={label} {...props}>
      {children}
    </button>
  );
}

function Spinner() { return <Loader2 className="spin" size={18} />; }

function Notice({ children, tone = "error", onClose }) {
  return (
    <div className={`notice notice-${tone}`}>
      {children}
      {onClose && <IconButton label="Dismiss" onClick={onClose}><X size={15} /></IconButton>}
    </div>
  );
}

function Avatar({ name = "User", size = "md" }) {
  const initials = name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase() || "U";
  return <span className={`avatar avatar-${size}`} role="img" aria-label={name}>{initials}</span>;
}

function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.up_next;
  return (
    <span className="status-badge" style={{ background: meta.bg, color: meta.color }}>
      {meta.label}
    </span>
  );
}

// ─── Confirm Modal ─────────────────────────────────────────
function ConfirmModal({ title, body, confirmLabel = "Confirm", danger = false, onConfirm, onCancel }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onCancel(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);
  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div className="modal confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3 id="confirm-title">{title}</h3>
          <IconButton label="Close" onClick={onCancel}><X size={18} /></IconButton>
        </div>
        {body && <p className="confirm-body">{body}</p>}
        <div className="modal-actions">
          <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
          <Button type="button" variant={danger ? "danger" : "primary"} onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}

// ─── Public layout ─────────────────────────────────────────
function PublicLayout() {
  const [menu, setMenu] = useState(false);
  const closeMenu = () => setMenu(false);

  // Close mobile menu on route change
  const location = useLocation();
  useEffect(() => { closeMenu(); }, [location.pathname]);

  return (
    <div className="public-shell">
      <header className="public-nav page-width">
        <Logo />
        <nav className={menu ? "mobile-open" : ""} onClick={(e) => { if (e.target.closest("a")) closeMenu(); }}>
          <NavLink to="/about">About</NavLink>
          <NavLink to="/pricing">Pricing</NavLink>
          <NavLink to="/faq">FAQ</NavLink>
          <NavLink to="/contact">Contact</NavLink>
          <Link className="nav-login" to="/login">Log in</Link>
          <ThemeToggle />
          <Link className="btn btn-primary" to="/signup">Start for free <ArrowRight size={15} /></Link>
        </nav>
        <IconButton
          label={menu ? "Close menu" : "Open menu"}
          aria-expanded={menu}
          className="menu-toggle"
          onClick={() => setMenu((m) => !m)}
        >
          {menu ? <X size={20} /> : <Menu size={20} />}
        </IconButton>
      </header>
      <Outlet />
      <RuixenGradientFooter className="public-footer">
        <div className="page-width footer-grid">
          <div>
            <Logo dark />
            <p>Small teams, moving with intent.</p>
          </div>
          <div>
            <strong>Product</strong>
            <Link to="/pricing">Plans</Link>
            <Link to="/faq">FAQ</Link>
          </div>
          <div>
            <strong>Company</strong>
            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
          </div>
          <div>
            <strong>Legal</strong>
            <Link to="/privacy">Privacy</Link>
            <Link to="/login">Account</Link>
          </div>
        </div>
        <div className="page-width footer-bottom">
          <span>© {new Date().getFullYear()} Flow Board</span>
          <span>Built for the work between ideas and done.</span>
        </div>
      </RuixenGradientFooter>
    </div>
  );
}

// ─── Landing page ──────────────────────────────────────────
function Home() {
  return (
    <main>
      <section className="hero page-width">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" />A calmer way to ship</div>
          <h1>Make work feel <em>in motion.</em></h1>
          <p className="hero-lede">Flow Board gives your team a clear place to plan, prioritize, and finish the work that matters.</p>
          <div className="hero-actions">
            <Link className="btn btn-primary btn-lg" to="/signup">Build your workspace <ArrowRight size={17} /></Link>
            <a className="text-link" href="#how-it-works">See how it works <span>↓</span></a>
          </div>
          <div className="social-proof">
            <div className="avatar-stack">
              <Avatar name="Alex" /><Avatar name="Morgan" /><Avatar name="Jordan" /><Avatar name="Sam" />
            </div>
            <span>Trusted by focused teams<br /><b>who prefer momentum over meetings.</b></span>
          </div>
        </div>
        <div className="hero-art">
          <div className="hero-grid" />
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="hero-board-card">
            <div className="mini-card-head">
              <span className="status-pill blue"><i />In progress</span>
              <MoreHorizontal size={16} />
            </div>
            <strong>Launch the new workspace</strong>
            <p>Make the next move obvious.</p>
            <div className="mini-card-foot">
              <span><Clock3 size={13} /> Today</span>
              <Avatar name="Morgan" size="sm" />
            </div>
          </div>
          <div className="hero-note">
            <Sparkles size={16} />
            <span><b>Good morning.</b><br />3 small wins waiting.</span>
          </div>
          <div className="hero-number">01</div>
        </div>
      </section>

      <section className="signal-strip">
        <div className="page-width signal-inner">
          <span>For teams who ship</span>
          <span>Product</span>
          <span>Design</span>
          <span>Operations</span>
          <span>Studios</span>
          <span>Startups</span>
        </div>
      </section>

      <section className="preview-section page-width">
        <div className="preview-heading">
          <div>
            <div className="eyebrow">A clearer view of work</div>
            <h2>Less chasing.<br /><em>More moving.</em></h2>
          </div>
          <p>Keep priorities, ownership, and progress together. Your team always knows what is next — and what is already done.</p>
        </div>
        <div className="product-preview" aria-hidden="true">
          <div className="preview-sidebar">
            <div className="preview-brand"><span className="brand-mark"><span /></span><b>flow.board</b></div>
            <span className="preview-nav-label">Workspace</span>
            <div className="preview-nav-item active"><LayoutGrid size={15} /> Overview</div>
            <div className="preview-nav-item"><Users size={15} /> Team space</div>
            <div className="preview-team">
              <span className="preview-team-mark">S</span>
              <span><b>Studio North</b><small>4 projects</small></span>
              <MoreHorizontal size={15} />
            </div>
            <div className="preview-sidebar-bottom">
              <Avatar name="Morgan" size="sm" />
              <span><b>Morgan Lee</b><small>Team admin</small></span>
            </div>
          </div>
          <div className="preview-workspace">
            <div className="preview-toolbar">
              <div>
                <span className="preview-breadcrumb">Studio North / Website refresh</span>
                <h3>Website refresh</h3>
              </div>
              <span className="preview-share"><Users size={14} /> Share</span>
            </div>
            <div className="preview-board-meta">
              <span><Sparkles size={14} /> A little progress adds up</span>
              <span className="preview-avatars">
                <Avatar name="Morgan" size="sm" /><Avatar name="Alex" size="sm" /><Avatar name="Jordan" size="sm" />
              </span>
            </div>
            <div className="preview-columns">
              <div className="preview-column">
                <div className="preview-column-title"><i className="todo" /> Up next <span>2</span></div>
                <div className="preview-task"><small>WEBSITE</small><b>Gather homepage references</b><span><Clock3 size={12} /> Today</span></div>
                <div className="preview-task"><small>CONTENT</small><b>Draft product story</b><span><Clock3 size={12} /> Tomorrow</span></div>
                <div className="preview-add"><Plus size={14} /> Add a card</div>
              </div>
              <div className="preview-column">
                <div className="preview-column-title"><i className="doing" /> In progress <span>1</span></div>
                <div className="preview-task featured">
                  <small>DESIGN</small><b>Build the new landing page</b>
                  <p>Keep the first impression clear and confident.</p>
                  <span><Avatar name="Alex" size="sm" /> <Clock3 size={12} /> In progress</span>
                </div>
              </div>
              <div className="preview-column">
                <div className="preview-column-title"><i className="done" /> Done <span>1</span></div>
                <div className="preview-task completed"><small>RESEARCH</small><b>Interview three customers</b><span><Check size={12} /> Just wrapped</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="feature-section page-width" id="how-it-works">
        <div className="section-heading">
          <div>
            <div className="eyebrow">A simple operating system</div>
            <h2>Everything your team needs.<br /><em>Nothing in the way.</em></h2>
          </div>
          <p>Work stays easy to see, easy to discuss, and easy to move forward.</p>
        </div>
        <div className="feature-grid">
          <Feature icon={<LayoutGrid />} number="01" title="One clear view"    copy="Bring projects, priorities, and people into a workspace that makes sense at a glance." />
          <Feature icon={<Zap />}        number="02" title="Less handoff"      copy="Cards carry the context. Teammates can pick up the next move without another meeting." />
          <Feature icon={<BarChart3 />}  number="03" title="Visible momentum" copy="Move work through a focused flow and feel the difference of knowing what is actually happening." />
        </div>
      </section>

      <section className="flow-section">
        <div className="page-width">
          <div className="eyebrow">A rhythm your team can keep</div>
          <h2>From first thought<br />to finished work.</h2>
          <div className="flow-steps">
            <article>
              <span className="flow-step-number">01</span>
              <ClipboardList size={21} />
              <h3>Get it clear</h3>
              <p>Collect ideas and priorities in one place your team can return to.</p>
            </article>
            <article>
              <span className="flow-step-number">02</span>
              <Zap size={21} />
              <h3>Keep it moving</h3>
              <p>Make ownership and the next action easy to see at a glance.</p>
            </article>
            <article>
              <span className="flow-step-number">03</span>
              <Check size={21} />
              <h3>Finish with focus</h3>
              <p>Move completed work out of the way and make room for what matters next.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="cta-section page-width">
        <div className="cta-panel">
          <div className="eyebrow">Your next good week</div>
          <h2>Give the work<br /><em>a place to go.</em></h2>
          <p>Set up your first workspace in minutes.</p>
          <Link className="btn btn-light btn-lg" to="/signup">Start for free <ArrowRight size={17} /></Link>
          <div className="cta-orb" />
        </div>
      </section>
    </main>
  );
}

function Feature({ icon, number, title, copy }) {
  return (
    <article className="feature-card">
      <div className="feature-icon">{icon}</div>
      <span className="feature-number">{number}</span>
      <h3>{title}</h3>
      <p>{copy}</p>
      <ArrowRight className="feature-arrow" size={18} />
    </article>
  );
}

function LandingPage() { return <Home />; }

// ─── Auth pages ────────────────────────────────────────────
function AuthPage({ mode }) {
  const isLogin = mode === "login";
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = isLogin
        ? await api.login({ email: form.email, password: form.password })
        : await api.register(form);
      tokenStore.set(data.accessToken);
      localStorage.setItem("flowboard_user", JSON.stringify(data.user));
      navigate("/app/organizations");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-visual">
        <Logo dark />
        <div className="auth-visual-copy">
          <div className="eyebrow"><span className="eyebrow-dot" />The focused workspace</div>
          <h1>Good work<br /><em>has a rhythm.</em></h1>
          <p>Flow Board makes the next move clear, so your team can spend its energy on the work itself.</p>
          <div className="auth-ticks">
            <span><Check size={14} /> Simple by design</span>
            <span><Check size={14} /> Ready when you are</span>
          </div>
        </div>
        <span className="auth-scribble">02 / 04</span>
      </div>

      <div className="auth-form-wrap">
        <Link className="back-link" to="/"><ArrowRight size={15} className="back-arrow" /> Back to home</Link>
        <div className="auth-form">
          <div className="eyebrow">{isLogin ? "Welcome back" : "Start here"}</div>
          <h2>{isLogin ? "Log in to your workspace" : "Create your workspace"}</h2>
          <p className="muted">{isLogin ? "Pick up exactly where you left off." : "A clear place for your team to do its best work."}</p>

          {error && <Notice onClose={() => setError("")}>{error}</Notice>}

          <form onSubmit={submit}>
            {!isLogin && (
              <label>
                Username
                <input
                  required minLength="3"
                  autoComplete="username"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  placeholder="your-name"
                />
              </label>
            )}
            <label>
              Email
              <input
                required type="email"
                autoComplete="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@company.com"
              />
            </label>
            <label>
              Password
              <span className="password-control">
                <input
                  required minLength="6"
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="At least 6 characters"
                />
                <IconButton
                  label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </IconButton>
              </span>
            </label>
            <Button type="submit" className="full-width" disabled={loading} aria-busy={loading}>
              {loading
                ? <><Spinner /> {isLogin ? "Signing in…" : "Creating account…"}</>
                : <>{isLogin ? "Log in" : "Create account"} <ArrowRight size={16} /></>
              }
            </Button>
          </form>

          <p className="auth-switch">
            {isLogin ? "New to Flow Board?" : "Already have an account?"}{" "}
            <Link to={isLogin ? "/signup" : "/login"}>{isLogin ? "Create an account" : "Log in"}</Link>
          </p>
        </div>
      </div>
    </main>
  );
}

// ─── App shell ─────────────────────────────────────────────
function AppShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobile, setMobile] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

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

  // Close user menu on outside click
  useEffect(() => {
    if (!userMenuOpen) return;
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [userMenuOpen]);

  const logout = async () => {
    setUserMenuOpen(false);
    await api.logout().catch(() => {});
    navigate("/login");
  };

  // Build breadcrumb label
  const bcLabel = location.pathname.includes("boards/")
    ? "Board"
    : location.pathname === "/app"
      ? "Overview"
      : "Organizations";

  return (
    <div className="app-shell">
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
        <Link className="side-mini-link" to="/app/organizations">
          <Users size={16} /> People &amp; boards <ArrowRight size={14} />
        </Link>
        <Link className="side-mini-link" to="/faq">
          <CircleHelp size={16} /> Help &amp; FAQ <ArrowRight size={14} />
        </Link>

        <div className="sidebar-bottom">
          <div className="user-chip">
            <span className="user-chip-icon"><User size={16} /></span>
            <span>
              <b>{accountName}</b>
              <small>Member</small>
            </span>
            <IconButton label="Log out" onClick={logout}>
              <LogOut size={16} />
            </IconButton>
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

            {/* User avatar + dropdown */}
            <div className="top-avatar" ref={userMenuRef}>
              <button
                className="user-avatar-btn"
                aria-label="Account menu"
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                onClick={() => setUserMenuOpen((o) => !o)}
              >
                <span className="user-avatar-icon"><User size={16} /></span>
                <ChevronDown size={13} className="avatar-chevron" />
              </button>

              {userMenuOpen && (
                <div className="user-dropdown" role="menu">
                  <div className="user-dropdown-info">
                    <span className="user-avatar-icon"><User size={16} /></span>
                    <span>
                      <b>{accountName}</b>
                      <small>Member</small>
                    </span>
                  </div>
                  <div className="user-dropdown-divider" />
                  <button role="menuitem" className="user-dropdown-item" onClick={logout}>
                    <LogOut size={15} /> Log out
                  </button>
                </div>
              )}
            </div>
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
        const [md, bd] = await Promise.all([api.members(active), api.boards(active)]);
        setMembers(md.members || []);
        setBoards(bd.boards || []);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (new URLSearchParams(location.search).get("create") === "1") {
      setModal("org");
      navigate(location.pathname, { replace: true });
    }
  }, [location.pathname, location.search, navigate]);

  const createOrg = async (payload) => {
    setSaving(true);
    try {
      const data = await api.createOrganization(payload);
      setModal(null);
      await load(orgId(data.org));
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const createBoard = async (payload) => {
    setSaving(true);
    try {
      await api.createBoard(selected, payload);
      setModal(null);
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
                <div className="org-metrics">
                  <span><b>{boards.length}</b>Boards</span>
                  <span><b>{members.length}</b>Members</span>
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
          title={modal === "org" ? "Create organization" : modal === "board" ? "Create board" : "Add a member"}
          onClose={() => { setModal(null); setError(""); }}
        >
          <FormModal
            type={modal}
            onSubmit={modal === "org" ? createOrg : modal === "board" ? createBoard : invite}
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

function FormModal({ type, onSubmit, saving, error, onCancel }) {
  const field = type === "invite" ? "username" : type === "org" ? "orgName" : type === "card" ? "title" : "name";
  const [form, setForm] = useState(type === "invite" ? { username: "" } : { [field]: "", description: "" });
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
          placeholder={type === "invite" ? "teammate" : type === "org" ? "Design team" : type === "card" ? "Prepare launch checklist" : "Website refresh"}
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
            : <><Check size={16} /> {type === "invite" ? "Add member" : type === "card" ? "Create card" : type === "org" ? "Create organization" : "Create board"}</>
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
            <IconButton label="Card actions" onClick={() => setMenu((m) => !m)}>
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

// ─── Simple pages ──────────────────────────────────────────
function SimplePage({ eyebrow, title, children }) {
  return (
    <main className="simple-page page-width">
      <div className="simple-hero">
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
      </div>
      <div className="simple-content">{children}</div>
    </main>
  );
}

function About() {
  return (
    <SimplePage eyebrow="A small team tool" title={<>Good work needs<br /><em>good conditions.</em></>}>
      <p className="lead">Flow Board is built around a simple belief: teams do their best work when the work is visible, the next step is clear, and the tool gets out of the way.</p>
      <div className="about-grid">
        <div>
          <span className="eyebrow">Our principle</span>
          <h2>Make momentum tangible.</h2>
        </div>
        <p>Not more ceremony. Not another place to update. Just a focused space where your team can see what matters and move it forward together.</p>
      </div>
    </SimplePage>
  );
}

function Pricing() {
  return (
    <SimplePage eyebrow="Plans that stay simple" title={<>A workspace that<br /><em>grows with you.</em></>}>
      <div className="price-card">
        <div>
          <span className="eyebrow">Early access</span>
          <h2>Free while you find your flow.</h2>
          <p>All the essentials for a small team to plan, share, and finish meaningful work.</p>
        </div>
        <div className="price-value">
          <strong>$0</strong>
          <span>per member / month</span>
        </div>
        <Link className="btn btn-primary" to="/signup">Start for free <ArrowRight size={16} /></Link>
      </div>
    </SimplePage>
  );
}

function FAQ() {
  return (
    <SimplePage eyebrow="Questions, answered" title={<>The short version<br /><em>of how it works.</em></>}>
      <div className="faq-list">
        <Faq q="What is Flow Board?" a="A lightweight workspace for teams to organize projects, keep priorities visible, and move cards from idea to done." />
        <Faq q="Do I need a team to use it?" a="No. Start by creating an organization for your work, then invite teammates when there is something useful to share." />
        <Faq q="How do organizations and boards work?" a="Organizations bring people together. Each organization can have multiple boards, and each board organizes work into cards." />
        <Faq q="Can I move cards between stages?" a="Yes. Every board has Up next, In progress, and Done columns. Drag a card to another column or use its actions menu." />
        <Faq q="Who can invite members or delete boards?" a="Organization administrators can invite and remove members and manage boards. All members can view and update cards." />
        <Faq q="Is Flow Board free?" a="Flow Board is currently available at no cost while the product is in early access." />
      </div>
      <p className="faq-contact">Still have a question? <Link to="/contact">Get in touch <ArrowRight size={14} /></Link></p>
    </SimplePage>
  );
}

function Faq({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`faq-item${open ? " open" : ""}`}>
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span>{q}</span>
        {open ? <X size={18} /> : <Plus size={18} />}
      </button>
      {open && <p>{a}</p>}
    </div>
  );
}

function Contact() {
  return (
    <SimplePage eyebrow="Say hello" title={<>Have a good<br /><em>question?</em></>}>
      <div className="contact-card">
        <p>We would love to hear what you are building, what feels stuck, or what would make Flow Board more useful.</p>
        <a className="btn btn-primary" href="mailto:hello@flowboard.local">
          hello@flowboard.local <ArrowRight size={16} />
        </a>
      </div>
    </SimplePage>
  );
}

function Privacy() {
  return (
    <SimplePage eyebrow="The fine print" title={<>Privacy, in<br /><em>plain language.</em></>}>
      <div className="prose">
        <p>Flow Board uses the information needed to create your account and power your workspace. Your password is encrypted before it is stored. We do not sell your information.</p>
        <h2>What we store</h2>
        <p>Your username, email, password hash, workspace memberships, boards, and cards. Session information is used to keep you signed in securely.</p>
        <h2>Questions</h2>
        <p>For privacy questions, contact the Flow Board team.</p>
      </div>
    </SimplePage>
  );
}

function NotFound() {
  return (
    <main className="not-found-page">
      <div className="not-found-mark">404</div>
      <div className="eyebrow">Looks like this page wandered off</div>
      <h1>We can't find that page.</h1>
      <p>It may have moved, or the link may be out of date. Let's get you back to your workspace.</p>
      <Link className="btn btn-primary" to="/">Back to Flow Board <ArrowRight size={16} /></Link>
    </main>
  );
}

// ─── Root ──────────────────────────────────────────────────
export default function App() {
  return (
    <ThemeProvider>
      <Routes>
        <Route path="/" element={<PublicLayout />}>
          <Route index element={<LandingPage />} />
          <Route path="about"   element={<About />} />
          <Route path="pricing" element={<Pricing />} />
          <Route path="faq"     element={<FAQ />} />
          <Route path="contact" element={<Contact />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="login"   element={<AuthPage mode="login" />} />
          <Route path="signup"  element={<AuthPage mode="signup" />} />
        </Route>
        <Route element={<RequireAuth />}>
          <Route path="/app"                                              element={<WorkspaceOverview />} />
          <Route path="/app/organizations"                                element={<OrganizationsPage />} />
          <Route path="/app/organizations/:orgId/boards/:boardId"         element={<BoardPage />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ThemeProvider>
  );
}
