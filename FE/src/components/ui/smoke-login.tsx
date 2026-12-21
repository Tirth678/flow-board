"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Eye, EyeOff, Moon, Sun } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import "./smoke-login.utilities.css";

type Theme = "light" | "dark";
type Mode = "login" | "signup";
type FormValues = { email: string; password: string; username?: string };

export type SmokeLoginProps = {
  mode?: Mode;
  theme?: Theme;
  onThemeChange?: (theme: Theme) => void;
  onSubmit?: (values: FormValues) => void | Promise<void>;
  error?: string;
  className?: string;
};

const THEMES: Record<Theme, Record<string, string>> = {
  light: {
    "--bg": "#f6f8fb", "--paper": "#ffffff", "--sheet": "#e4e9f0", "--ink": "#172234",
    "--muted": "#657891", "--line": "#e4e9f0", "--field": "#ffffff", "--accent": "#3a63f3",
    "--btn": "#172234", "--btn-ink": "#ffffff", "--grain-blend": "multiply",
  },
  dark: {
    "--bg": "#0e1726", "--paper": "#172234", "--sheet": "#223149", "--ink": "#f3f6fb",
    "--muted": "#aebbd0", "--line": "#34445c", "--field": "#1b293c", "--accent": "#83a0ff",
    "--btn": "#3a63f3", "--btn-ink": "#ffffff", "--grain-blend": "soft-light",
  },
};

const GRAIN = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .6 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
const fieldCls = "mt-2 h-12 w-full rounded-[14px] border border-[var(--line)] bg-[var(--field)] px-4 text-[15px] text-[var(--ink)] shadow-[0_1px_2px_rgb(0_0_0/0.04)_inset] outline-none transition-[border-color,box-shadow,background-color] duration-300 placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)] focus:shadow-[0_0_0_4px_color-mix(in_oklab,var(--accent)_18%,transparent)]";

export function SmokeLogin({ mode = "login", theme: controlledTheme, onThemeChange, onSubmit, error, className }: SmokeLoginProps) {
  const [localTheme, setLocalTheme] = useState<Theme>(controlledTheme ?? "light");
  const [theme, setThemeState] = useState<Theme>(controlledTheme ?? localTheme);
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const reduce = useReducedMotion();
  const dark = theme === "dark";
  const isSignup = mode === "signup";

  useEffect(() => {
    if (controlledTheme) setThemeState(controlledTheme);
  }, [controlledTheme]);

  const setTheme = (next: Theme) => {
    setLocalTheme(next);
    setThemeState(next);
    onThemeChange?.(next);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    setBusy(true);
    try {
      await onSubmit?.({
        email: String(data.get("email") ?? ""),
        password: String(data.get("password") ?? ""),
        ...(isSignup ? { username: String(data.get("username") ?? "") } : {}),
      });
    } finally {
      setBusy(false);
    }
  };

  const rise = (i: number) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 10, filter: "blur(10px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: { duration: 0.75, delay: 0.1 + i * 0.06, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <main style={THEMES[theme] as CSSProperties} className={cn("smoke-login relative grid w-full grid-cols-1 gap-3 overflow-x-clip bg-[var(--bg)] p-3 text-[var(--ink)] transition-colors duration-700 lg:grid-cols-[1.08fr_1fr]", className)}>
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0 opacity-30" style={{ backgroundImage: GRAIN, mixBlendMode: "var(--grain-blend)" as CSSProperties["mixBlendMode"] }} />

      <section className="relative z-[1] min-h-[190px] lg:min-h-0">
        <div aria-hidden className="absolute inset-0 rotate-[-1.2deg] rounded-[24px] bg-[var(--sheet)] shadow-sm transition-colors duration-700" />
        <div aria-hidden className="absolute inset-0 rotate-[0.7deg] rounded-[24px] bg-[var(--paper)] shadow-sm transition-colors duration-700" />
        <div className="smoke-login-paper relative h-full min-h-[190px] overflow-hidden rounded-[24px] bg-[var(--paper)] shadow-[0_1px_0_rgb(255_255_255/0.25)_inset,0_1px_2px_rgb(0_0_0/0.08),0_24px_48px_-24px_rgb(0_0_0/0.35)] transition-colors duration-700">
          <SmokeCanvas dark={dark} />
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-50" style={{ backgroundImage: GRAIN, mixBlendMode: "var(--grain-blend)" as CSSProperties["mixBlendMode"] }} />
          <motion.div {...rise(0)} className="absolute left-6 top-6 text-[15px] font-semibold tracking-[-0.02em]">Flow Board</motion.div>
          <motion.div {...rise(1)} className="absolute inset-x-6 bottom-6 hidden max-w-[22rem] sm:block">
            <p className="text-[clamp(22px,3vw,34px)] font-medium leading-[1.1] tracking-[-0.035em]">Make room for good work.</p>
            <p className="mt-2 text-[13px] text-[var(--muted)]">A clear place for your team to move forward.</p>
          </motion.div>
        </div>
      </section>

      <section className="relative z-[1] flex items-center justify-center px-4 py-7 sm:px-10 lg:py-12">
        <ThemeSwitch theme={theme} onToggle={() => setTheme(dark ? "light" : "dark")} />
        <div className="w-full max-w-[360px] py-4">
          <motion.h1 {...rise(2)} className="text-[34px] font-semibold leading-none tracking-[-0.045em]">{isSignup ? "Create your workspace" : "Welcome back"}</motion.h1>
          <motion.p {...rise(3)} className="mt-3 text-[15px] text-[var(--muted)]">{isSignup ? "A clear place for your team to do its best work." : "Sign in to pick up where you left off."}</motion.p>
          {error && <p role="alert" className="mt-4 rounded-xl border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-200">{error}</p>}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {isSignup && <motion.div {...rise(4)}>
              <label htmlFor="smoke-username" className="text-[13px] font-medium text-[var(--ink)]">Username</label>
              <input id="smoke-username" name="username" required minLength={3} autoComplete="username" placeholder="your-name" className={fieldCls} />
            </motion.div>}
            <motion.div {...rise(5)}>
              <label htmlFor="smoke-email" className="text-[13px] font-medium text-[var(--ink)]">Email</label>
              <input id="smoke-email" name="email" type="email" required autoComplete="email" placeholder="you@company.com" className={fieldCls} />
            </motion.div>
            <motion.div {...rise(6)}>
              <div className="flex items-baseline justify-between">
                <label htmlFor="smoke-password" className="text-[13px] font-medium text-[var(--ink)]">Password</label>
                {!isSignup && <span className="text-[12px] text-[var(--muted)]">Keep it secure</span>}
              </div>
              <div className="relative">
                <input id="smoke-password" name="password" type={showPw ? "text" : "password"} required minLength={6} autoComplete={isSignup ? "new-password" : "current-password"} placeholder="At least 6 characters" className={cn(fieldCls, "pr-12")} />
                <button type="button" onClick={() => setShowPw((value) => !value)} aria-label={showPw ? "Hide password" : "Show password"} className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-[10px] text-[var(--muted)] transition-colors hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]">
                  {showPw ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
                </button>
              </div>
            </motion.div>
            <motion.div {...rise(7)} className="pt-1">
              <button type="submit" disabled={busy} aria-busy={busy} className="group relative flex h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-[var(--btn)] text-[15px] font-medium text-[var(--btn-ink)] shadow-[0_1px_2px_rgb(0_0_0/0.2),0_10px_24px_-12px_var(--accent)] transition-[transform,background-color,box-shadow] duration-300 hover:shadow-[0_14px_30px_-12px_var(--accent)] active:scale-[0.985] disabled:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">
                {busy ? <span className="size-[18px] animate-spin rounded-full border-2 border-current border-r-transparent" /> : <>{isSignup ? "Create account" : "Sign in"}<ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" /></>}
              </button>
            </motion.div>
          </form>

          <motion.p {...rise(8)} className="mt-6 text-center text-[13px] text-[var(--muted)]">
            {isSignup ? "Already have an account? " : "New to Flow Board? "}
            <Link to={isSignup ? "/login" : "/signup"} className="font-medium text-[var(--ink)] underline-offset-4 hover:underline">{isSignup ? "Log in" : "Create an account"}</Link>
          </motion.p>
        </div>
      </section>
    </main>
  );
}

function ThemeSwitch({ theme, onToggle }: { theme: Theme; onToggle: () => void }) {
  const dark = theme === "dark";
  return <button type="button" onClick={onToggle} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} className="absolute right-3 top-3 z-10 flex h-9 items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--field)] pl-2.5 pr-3.5 text-[13px] font-medium shadow-sm transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:right-6 sm:top-6">
    <AnimatePresence initial={false} mode="popLayout"><motion.span key={theme} initial={{ opacity: 0, rotate: -90, scale: 0.6 }} animate={{ opacity: 1, rotate: 0, scale: 1 }} exit={{ opacity: 0, rotate: 90, scale: 0.6 }} transition={{ type: "spring", stiffness: 380, damping: 26 }} className="grid size-4 place-items-center">{dark ? <Moon className="size-4" /> : <Sun className="size-4" />}</motion.span></AnimatePresence>
    {dark ? "Dark" : "Light"}
  </button>;
}

const RENDER_SCALE = 0.4;
const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uDark;
float hash(vec2 p){p=fract(p*vec2(234.34,435.345));p+=dot(p,p+34.23);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 r=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){v+=a*noise(p);p=r*p*2.02+vec2(1.7,9.2);a*=.5;}return v;}
void main(){vec2 uv=gl_FragCoord.xy/uRes;float ar=uRes.x/uRes.y;vec2 p=vec2(uv.x*ar,uv.y)*1.25;float t=uTime*.07;vec2 d=p-vec2(uMouse.x*ar,uMouse.y)*1.25;float k=exp(-dot(d,d)*1.6);p+=vec2(-d.y,d.x)*k*.55;vec2 q=vec2(fbm(p+vec2(0.,t)),fbm(p+vec2(5.2,1.3)-t*.8));vec2 r=vec2(fbm(p+3.*q+vec2(1.7,9.2)+t*1.2),fbm(p+3.*q+vec2(8.3,2.8)-t));float f=fbm(p+2.6*r+vec2(t*.4,-t*.3));float smoke=smoothstep(.3,.85,f);smoke*=smoke;float wisp=smoothstep(.55,.75,f)*(1.-smoothstep(.75,.95,f));float vein=(1.-smoothstep(0.,.04,abs(f-.58)))*smoothstep(.42,.62,r.y);vec3 accent=vec3(.23,.39,.95);vec3 paper=vec3(.965,.973,.99);vec3 lit=mix(paper,vec3(.08,.12,.2),smoke*.92);lit=mix(lit,accent,vein*.7);lit+=(1.-smoke)*wisp*.03;vec3 night=mix(vec3(.04,.055,.09),vec3(.03,.045,.08),uv.y);vec3 drk=night+vec3(.65,.72,.88)*smoke*.62+vec3(.9)*wisp*.08;drk+=accent*vein*.8;vec3 col=mix(lit,drk,uDark);col+=(hash(gl_FragCoord.xy+fract(t))-.5)/255.;gl_FragColor=vec4(col,1.);}`;

function SmokeCanvas({ dark }: { dark: boolean }) {
  const [mobile, setMobile] = useState(() => window.matchMedia("(max-width: 640px)").matches);
  const ref = useRef<HTMLCanvasElement | null>(null);
  const darkRef = useRef(dark ? 1 : 0);
  const redraw = useRef<() => void>(() => {});
  useEffect(() => {
    const query = window.matchMedia("(max-width: 640px)");
    const update = () => setMobile(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const canvas = ref.current;
    if (mobile || !canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false, powerPreference: "low-power" });
    if (!gl) return;
    const makeShader = (type: number, source: string) => { const shader = gl.createShader(type); if (!shader) return null; gl.shaderSource(shader, source); gl.compileShader(shader); return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null; };
    const vertex = makeShader(gl.VERTEX_SHADER, VERT), fragment = makeShader(gl.FRAGMENT_SHADER, FRAG);
    if (!vertex || !fragment) return;
    const program = gl.createProgram(); if (!program) return;
    gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "a"); gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const uRes=gl.getUniformLocation(program,"uRes"),uTime=gl.getUniformLocation(program,"uTime"),uMouse=gl.getUniformLocation(program,"uMouse"),uDark=gl.getUniformLocation(program,"uDark");
    const reduce=window.matchMedia("(prefers-reduced-motion: reduce)"), started=performance.now(), mouse={x:.7,y:.4,tx:.7,ty:.4}; let shade=darkRef.current,time=40,raf=0,last=0;
    const draw=()=>{gl.uniform2f(uRes,canvas.width,canvas.height);gl.uniform1f(uTime,time);gl.uniform2f(uMouse,mouse.x,mouse.y);gl.uniform1f(uDark,shade);gl.drawArrays(gl.TRIANGLES,0,3);};
    const loop=(now:number)=>{raf=requestAnimationFrame(loop);if(now-last<1000/30-2)return;const dt=Math.min((now-last)/1000,.1);last=now;time=40+(now-started)/1000;mouse.x+=(mouse.tx-mouse.x)*Math.min(1,dt*2.2);mouse.y+=(mouse.ty-mouse.y)*Math.min(1,dt*2.2);shade+=(darkRef.current-shade)*Math.min(1,dt*3.5);draw();};
    const play=()=>{cancelAnimationFrame(raf);if(reduce.matches)draw();else raf=requestAnimationFrame(loop);};
    redraw.current=()=>{if(reduce.matches){shade=darkRef.current;draw();}};
    const move=(event:PointerEvent)=>{const box=canvas.getBoundingClientRect();mouse.tx=(event.clientX-box.left)/box.width;mouse.ty=1-(event.clientY-box.top)/box.height;};
    const resize=new ResizeObserver(()=>{const scale=Math.min(window.devicePixelRatio||1,2)*RENDER_SCALE;canvas.width=Math.max(1,Math.round(canvas.clientWidth*scale));canvas.height=Math.max(1,Math.round(canvas.clientHeight*scale));gl.viewport(0,0,canvas.width,canvas.height);draw();});
    resize.observe(canvas);canvas.addEventListener("pointermove",move,{passive:true});reduce.addEventListener("change",play);play();
    return()=>{cancelAnimationFrame(raf);resize.disconnect();canvas.removeEventListener("pointermove",move);reduce.removeEventListener("change",play);gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vertex);gl.deleteShader(fragment);};
  },[mobile]);
  useEffect(()=>{darkRef.current=dark?1:0;redraw.current();},[dark]);
  return mobile ? null : <canvas ref={ref} aria-hidden="true" className="absolute inset-0 size-full" />;
}
