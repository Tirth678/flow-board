import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Link, NavLink, Navigate, Outlet, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight, BarChart3, Building2, Check, CircleHelp, ClipboardList, Clock3, Command,
  FolderKanban, LayoutGrid, ListTodo, Loader2, LogOut, Menu, Moon, MoreHorizontal, PanelLeftClose, PanelLeftOpen, Plus, Search,
  Eye, EyeOff, Pencil, Sparkles, Sun, Trash2, UserPlus, Users, X, Zap,
} from "lucide-react";
import { api, orgId, tokenStore, userFromStorage } from "./lib/api";
import { RuixenGradientFooter } from "@/components/ui/ruixen-gradient-footer";
const SkylineFreelanceHeroDemo = lazy(() => import("./components/skyline-freelance-hero-demo"));
const MeshDriftBackground = lazy(() => import("./components/ui/mesh-drift-background"));
const SmokeLogin = lazy(() => import("./components/ui/smoke-login").then((module) => ({ default: module.SmokeLogin })));
const PrivateRouteGroup = lazy(() => import("./AppPrivate.jsx"));
const About = lazy(() => import("./PublicPages.jsx").then((module) => ({ default: module.About })));
const FeaturesPage = lazy(() => import("./PublicPages.jsx").then((module) => ({ default: module.FeaturesPage })));
const HowItWorks = lazy(() => import("./PublicPages.jsx").then((module) => ({ default: module.HowItWorks })));
const Pricing = lazy(() => import("./PublicPages.jsx").then((module) => ({ default: module.Pricing })));
const FAQ = lazy(() => import("./PublicPages.jsx").then((module) => ({ default: module.FAQ })));
const Contact = lazy(() => import("./PublicPages.jsx").then((module) => ({ default: module.Contact })));
const Privacy = lazy(() => import("./PublicPages.jsx").then((module) => ({ default: module.Privacy })));

// ─── Status config ─────────────────────────────────────────
export const statuses = [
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
export const ThemeContext = createContext({ theme: "light", toggle: () => {} });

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

export function ThemeToggle({ className = "" }) {
  const { theme, toggle } = useContext(ThemeContext);
  return (
    <IconButton className={className} label={`Switch to ${theme === "light" ? "dark" : "light"} mode`} onClick={toggle}>
      {theme === "light" ? <Moon size={17} /> : <Sun size={17} />}
    </IconButton>
  );
}

// ─── Primitives ────────────────────────────────────────────
export function Logo({ dark = false }) {
  return (
    <Link to="/" className={`brand ${dark ? "brand-dark" : ""}`}>
      <img className="brand-mark-img" src="/flow-board-mark.png" alt="" aria-hidden="true" />
      <span>Flow Board</span>
    </Link>
  );
}

export function Button({ children, variant = "primary", className = "", type = "button", ...props }) {
  return (
    <button type={type} className={`btn btn-${variant} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function IconButton({ label, children, type = "button", className = "", ...props }) {
  return (
    <button type={type} className={`icon-button ${className}`} aria-label={label} title={label} {...props}>
      {children}
    </button>
  );
}

export function Spinner() { return <Loader2 className="spin" size={18} />; }

export function Notice({ children, tone = "error", onClose }) {
  return (
    <div className={`notice notice-${tone}`}>
      {children}
      {onClose && <IconButton label="Dismiss" onClick={onClose}><X size={15} /></IconButton>}
    </div>
  );
}

export function Avatar({ name = "User", size = "md" }) {
  const initials = name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase() || "U";
  return <span className={`avatar avatar-${size}`} role="img" aria-label={name}>{initials}</span>;
}

export function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.up_next;
  return (
    <span className="status-badge" style={{ background: meta.bg, color: meta.color }}>
      {meta.label}
    </span>
  );
}

// ─── Confirm Modal ─────────────────────────────────────────
export function ConfirmModal({ title, body, confirmLabel = "Confirm", danger = false, onConfirm, onCancel }) {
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

  const isAuthRoute = ["/login", "/signup"].includes(location.pathname);
  const showMeshBackground = location.pathname !== "/" && !isAuthRoute;

  return (
    <div className={`public-shell${showMeshBackground ? " has-mesh-background" : ""}`}>
      {showMeshBackground && <Suspense fallback={null}><MeshDriftBackground /></Suspense>}
      {location.pathname !== "/" && <header className="public-nav page-width">
        {!isAuthRoute && <Logo />}
        <nav className={menu ? "mobile-open" : ""} aria-label="Primary navigation" onClick={(e) => { if (e.target.closest("a")) closeMenu(); }}>
          <div className="public-nav-links">
            <NavLink to="/features">Features</NavLink>
            <NavLink to="/how-it-works">How it works</NavLink>
            <NavLink to="/pricing">Pricing</NavLink>
            <NavLink to="/faq">FAQ</NavLink>
          </div>
          <div className="public-nav-actions">
            <ThemeToggle />
            <Link className="btn btn-primary" to="/signup">Get Started Free <ArrowRight size={15} /></Link>
          </div>
        </nav>
        <ThemeToggle className="mobile-theme-toggle" />
        <IconButton
          label={menu ? "Close menu" : "Open menu"}
          aria-expanded={menu}
          className="menu-toggle"
          onClick={() => setMenu((m) => !m)}
        >
          {menu ? <X size={20} /> : <Menu size={20} />}
        </IconButton>
      </header>}
      <Outlet />
      {!isAuthRoute && <RuixenGradientFooter className="public-footer">
        <div className="page-width footer-grid">
          <div>
            <Logo dark />
            <p>Small teams, moving with intent.</p>
          </div>
          <div>
            <strong>Product</strong>
            <Link to="/features">Features</Link>
            <Link to="/how-it-works">How it works</Link>
            <Link to="/pricing">Pricing</Link>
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
      </RuixenGradientFooter>}
    </div>
  );
}

// ─── Landing page ──────────────────────────────────────────
function Home() {
  const { theme, toggle } = useContext(ThemeContext);

  return (
    <main>
      <Suspense fallback={<div className="landing-hero-loading" aria-label="Loading Flow Board preview"><Spinner /></div>}>
        <SkylineFreelanceHeroDemo theme={theme} onThemeToggle={toggle} />
      </Suspense>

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

      <section className="flow-section" id="flow">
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
  const { theme, toggle } = useContext(ThemeContext);
  const [error, setError] = useState("");

  const submit = async ({ email, password, username }) => {
    setError("");
    try {
      const data = isLogin
        ? await api.login({ email, password })
        : await api.register({ username, email, password });
      tokenStore.set(data.accessToken);
      localStorage.setItem("flowboard_user", JSON.stringify(data.user));
      navigate("/app/organizations");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  };

  return (
    <Suspense fallback={<main className="smoke-login-fallback" aria-label="Loading sign in form" />}>
      <SmokeLogin
        mode={isLogin ? "login" : "signup"}
        theme={theme === "dark" ? "dark" : "light"}
        onThemeChange={(nextTheme) => { if (nextTheme !== theme) toggle(); }}
        onSubmit={submit}
        error={error}
      />
    </Suspense>
  );
}

// ─── App shell ─────────────────────────────────────────────
// ─── Simple pages ──────────────────────────────────────────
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
          <Route element={<Suspense fallback={<div className="auth-loading" aria-label="Loading page" />}><Outlet /></Suspense>}>
            <Route path="about" element={<About />} />
            <Route path="features" element={<FeaturesPage />} />
            <Route path="how-it-works" element={<HowItWorks />} />
            <Route path="pricing" element={<Pricing />} />
            <Route path="faq" element={<FAQ />} />
            <Route path="contact" element={<Contact />} />
            <Route path="privacy" element={<Privacy />} />
          </Route>
          <Route path="login"   element={<AuthPage mode="login" />} />
          <Route path="signup"  element={<AuthPage mode="signup" />} />
        </Route>
        <Route path="/app/*" element={<Suspense fallback={<div className="auth-loading" aria-label="Loading workspace" />}><PrivateRouteGroup /></Suspense>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ThemeProvider>
  );
}
