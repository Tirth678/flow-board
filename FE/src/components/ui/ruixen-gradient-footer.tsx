"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

type Stop = { offset: number; color: string };

const VBW = 1271;
const VBH = 599;

const FLOW_BOARD_STOPS: Stop[] = [
  { offset: 0, color: "#14233b" },
  { offset: 0.22, color: "#25449f" },
  { offset: 0.46, color: "#3e5fc3" },
  { offset: 0.72, color: "#7d96df" },
  { offset: 1, color: "#dce7ff00" },
];

function bellHeights(n: number, peak: number, valley: number): number[] {
  const mid = (n - 1) / 2;
  return Array.from({ length: n }, (_, i) => {
    const t = mid === 0 ? 0 : Math.abs(i - mid) / mid;
    const eased = 1 - Math.pow(t, 1.24);
    return peak * VBH * (valley + (1 - valley) * eased);
  });
}

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

export interface RuixenGradientFooterProps {
  children?: ReactNode;
  gradientHeight?: string;
  minReveal?: number;
  bars?: number;
  blur?: number;
  peak?: number;
  valley?: number;
  stops?: Stop[];
  className?: string;
  style?: CSSProperties;
}

export function RuixenGradientFooter({
  children,
  gradientHeight = "40vh",
  minReveal = 0.035,
  bars = 9,
  blur = 15,
  peak = 0.98,
  valley = 0.55,
  stops = FLOW_BOARD_STOPS,
  className,
  style,
}: RuixenGradientFooterProps) {
  const uid = useId().replace(/:/g, "");
  const bandRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(minReveal);

  useEffect(() => {
    const element = bandRef.current;
    if (!element) return;

    const doc = element.ownerDocument;
    const win = doc.defaultView ?? window;
    const measure = () => {
      const height = element.offsetHeight || 1;
      const left = doc.documentElement.scrollHeight - win.innerHeight - win.scrollY;
      const progressToEnd = clamp01((height - left) / height);
      setProgress(minReveal + (1 - minReveal) * progressToEnd);
    };

    measure();
    win.addEventListener("scroll", measure, { passive: true });
    win.addEventListener("resize", measure, { passive: true });
    return () => {
      win.removeEventListener("scroll", measure);
      win.removeEventListener("resize", measure);
    };
  }, [minReveal]);

  const columnWidth = VBW / bars;

  return (
    <footer
      className={className}
      style={{ paddingBottom: gradientHeight, ...style }}
    >
      <div className="ruixen-footer-content">{children}</div>
      <div
        ref={bandRef}
        aria-hidden="true"
        className="ruixen-footer-glow"
        style={{
          height: gradientHeight,
          opacity: 0.58,
          transform: `scaleY(${progress})`,
        }}
      >
        <svg
          style={{ height: "100%", width: "100%", display: "block" }}
          viewBox={`0 0 ${VBW} ${VBH}`}
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id={`grad-${uid}`} x1="0" y1="1" x2="0" y2="0">
              {stops.map((stop, index) => (
                <stop key={index} offset={stop.offset} stopColor={stop.color} />
              ))}
            </linearGradient>
            <filter
              id={`blur-${uid}`}
              x="-50%"
              y="-50%"
              width="200%"
              height="200%"
            >
              <feGaussianBlur stdDeviation={blur} />
            </filter>
          </defs>
          {bellHeights(bars, peak, valley).map((barHeight, index) => (
            <g key={index} filter={`url(#blur-${uid})`}>
              <rect
                x={index * columnWidth}
                y={VBH - barHeight}
                width={columnWidth * 1.23}
                height={barHeight}
                fill={`url(#grad-${uid})`}
              />
            </g>
          ))}
        </svg>
      </div>
    </footer>
  );
}
