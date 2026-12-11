import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

const OUTLINE = `stroke="#121212" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"`;

const face = (cx: number, cy: number, scale = 1) => `
  <ellipse cx="${cx - 9 * scale}" cy="${cy - 4 * scale}" rx="${3.2 * scale}" ry="${4.6 * scale}" fill="#121212"/>
  <ellipse cx="${cx + 9 * scale}" cy="${cy - 4 * scale}" rx="${3.2 * scale}" ry="${4.6 * scale}" fill="#121212"/>
  <path d="M${cx - 12 * scale} ${cy + 6 * scale} Q${cx} ${cy + 17 * scale} ${cx + 12 * scale} ${cy + 6 * scale}" fill="none" ${OUTLINE}/>`;

export const art: Record<string, string> = {
  lollipop: `<rect x="46.5" y="52" width="7" height="40" rx="3.5" fill="#fff" ${OUTLINE}/><circle cx="50" cy="36" r="27" fill="#ff4fa3" ${OUTLINE}/><path d="M50 36c0-3 4-4 6-2 3 3 1 9-4 10-7 1-12-5-10-12 2-8 12-11 19-6 8 6 8 18 0 24-9 6-23 3-26-8" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>`,
  banana: `<path d="M26 22C14 56 38 84 80 78c6-1 6-8 0-9-28 1-44-19-42-45z" fill="#ffd84a" ${OUTLINE}/><path d="M28 36c0 18 12 32 34 37" fill="none" stroke="#e8a92a" stroke-width="3" stroke-linecap="round"/><path d="M27 23l-3-10 11-1 3 11z" fill="#7a5222" ${OUTLINE}/>`,
  mushroom: `<path d="M38 56l-3 26c0 7 30 7 30 0l-3-26z" fill="#fff3dc" ${OUTLINE}/><path d="M12 54c0-34 76-34 76 0 0 5-76 5-76 0z" fill="#ff2d3d" ${OUTLINE}/><circle cx="32" cy="38" r="6" fill="#fff"/><circle cx="54" cy="30" r="5" fill="#fff"/><circle cx="70" cy="44" r="5.5" fill="#fff"/>`,
  smiley: `<circle cx="50" cy="50" r="38" fill="#ffd400" ${OUTLINE}/>${face(50, 50, 1.25)}`,
  wink: `<circle cx="50" cy="50" r="38" fill="#3c6bff" ${OUTLINE}/><path d="M32 44q6-6 12 0" fill="none" ${OUTLINE}/><ellipse cx="62" cy="44" rx="4" ry="5.6" fill="#121212"/><path d="M34 60q16 16 32 0" fill="#fff" ${OUTLINE}/>`,
  heart: `<path d="M50 86C20 66 9 47 17 30c8-15 26-14 33 1 7-15 25-16 33-1 8 17-3 36-33 56z" fill="#ff2d55" ${OUTLINE}/><path d="M28 32c4-5 10-5 13 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  bolt: `<path d="M59 8L23 56h22l-8 36 40-52H55l10-32z" fill="#ffe14d" ${OUTLINE}/>`,
  lips: `<path d="M10 50c12-22 28-22 40-12 12-10 28-10 40 12-12 26-68 26-80 0z" fill="#ff2d3d" ${OUTLINE}/><path d="M22 50c14-5 42-5 56 0-10 12-46 12-56 0z" fill="#4a0b18"/><path d="M30 49h40v4c-13 2-27 2-40 0z" fill="#fff"/>`,
  glasses: `<path d="M6 40h88v18c0 8-4 11-11 11H63c-5 0-7-4-9-8l-4-7-4 7c-2 4-4 8-9 8H17c-7 0-11-3-11-11z" fill="#fff" ${OUTLINE}/><rect x="13" y="45" width="30" height="17" rx="4" fill="#ff2d3d"/><rect x="57" y="45" width="30" height="17" rx="4" fill="#2f6bff"/>`,
  pill: `<g transform="rotate(-38 50 50)"><path d="M50 35H33a15 15 0 0 0 0 30h17z" fill="#3c6bff"/><path d="M50 35h17a15 15 0 0 1 0 30H50z" fill="#ff2d3d"/><rect x="18" y="35" width="64" height="30" rx="15" fill="none" ${OUTLINE}/><path d="M50 35v30" ${OUTLINE}/></g>`,
  eightball: `<circle cx="50" cy="50" r="38" fill="#161616" ${OUTLINE}/><circle cx="57" cy="41" r="15" fill="#fff"/><circle cx="57" cy="36" r="4" fill="none" stroke="#161616" stroke-width="2.8"/><circle cx="57" cy="45" r="5" fill="none" stroke="#161616" stroke-width="2.8"/>`,
  daisy: `${[0, 45, 90, 135, 180, 225, 270, 315].map((rotation) => `<ellipse cx="50" cy="24" rx="11" ry="18" transform="rotate(${rotation} 50 50)" fill="#fff" ${OUTLINE}/>`).join("")}<circle cx="50" cy="50" r="17" fill="#ffd400" ${OUTLINE}/>${face(50, 50, 0.62)}`,
  star: `<path d="M50 8l11 25 27 3-20 18 6 27-24-14-24 14 6-27-20-18 27-3z" fill="#ff7ad9" ${OUTLINE}/>${face(50, 50, 0.7)}`,
  icepop: `<rect x="44" y="62" width="12" height="30" rx="5" fill="#f2c27b" ${OUTLINE}/><path d="M28 24a14 14 0 0 1 14-14h16a14 14 0 0 1 14 14v42H28z" fill="#ff3b5c" ${OUTLINE}/><path d="M37 24v32M50 20v34" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`,
  cherry: `<path d="M50 14c-8 18-20 30-26 48M50 14c4 20 12 34 24 46" fill="none" stroke="#2c8a3a" stroke-width="3.5"/><path d="M50 14c10-6 22-4 28 4-10 6-20 4-28-4z" fill="#3fd06a" ${OUTLINE}/><circle cx="26" cy="68" r="17" fill="#e8132f" ${OUTLINE}/><circle cx="72" cy="66" r="17" fill="#e8132f" ${OUTLINE}/>`,
  eyes: `<ellipse cx="32" cy="50" rx="19" ry="25" fill="#fff" ${OUTLINE}/><ellipse cx="68" cy="50" rx="19" ry="25" fill="#fff" ${OUTLINE}/><circle cx="39" cy="55" r="9" fill="#121212"/><circle cx="75" cy="55" r="9" fill="#121212"/><circle cx="42" cy="52" r="2.6" fill="#fff"/><circle cx="78" cy="52" r="2.6" fill="#fff"/>`,
  bomb: `<circle cx="44" cy="58" r="30" fill="#232323" ${OUTLINE}/><path d="M62 28c6-12 16-14 22-8" fill="none" stroke="#8a6a3a" stroke-width="4"/><path d="M86 8l3 8 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#ffd400" ${OUTLINE}/>`,
  planet: `<circle cx="50" cy="50" r="26" fill="#a35bff" ${OUTLINE}/><path d="M12 62c-6-8 18-22 40-28s46-6 48 4c1 6-9 13-24 19" fill="none" stroke="#ff9d2e" stroke-width="8" stroke-linecap="round"/>`,
  donut: `<circle cx="50" cy="50" r="38" fill="#d99a5b" ${OUTLINE}/><path d="M16 46c4-20 20-30 34-30 20 0 34 14 34 32-4 6-8 2-12 6s-8 8-14 4-10-2-14 0-10 4-14 0-8-6-14-12z" fill="#ff6fb5" ${OUTLINE}/><circle cx="50" cy="50" r="11" fill="#d99a5b" ${OUTLINE}/>`,
  sparkle: `<path d="M50 6c4 26 18 40 44 44-26 4-40 18-44 44-4-26-18-40-44-44 26-4 40-18 44-44z" fill="#3fd0ff" ${OUTLINE}/>`,
  ghost: `<path d="M22 86V44c0-18 12-30 28-30s28 12 28 30v42l-9-7-9 7-10-7-10 7-9-7z" fill="#e9e2ff" ${OUTLINE}/><ellipse cx="40" cy="46" rx="5" ry="7" fill="#121212"/><ellipse cx="60" cy="46" rx="5" ry="7" fill="#121212"/>`,
};

export const stickerNames = Object.keys(art);

export function sticker(name: string, lift = 1) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 124 124"><defs><filter id="cut"><feMorphology in="SourceAlpha" operator="dilate" radius="5.5" result="edge"/><feFlood flood-color="#ffffff"/><feComposite in2="edge" operator="in" result="border"/><feGaussianBlur in="edge" stdDeviation="${3.5 * lift}"/><feOffset dy="${4 * lift}" result="blur"/><feFlood flood-color="#000000" flood-opacity="${0.45 * lift}"/><feComposite in2="blur" operator="in" result="shadow"/><feMerge><feMergeNode in="shadow"/><feMergeNode in="border"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#cut)">${art[name]}</g></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

type StickerFloodProps = { look?: "shapes" | "stickers"; stickers?: string[]; fill?: number; size?: number; color?: string; className?: string };

export function StickerFlood({ look = "shapes", stickers = stickerNames, fill = 0.3, size = 0.085, color = "#ffffff", className = "" }: StickerFloodProps) {
  const host = useRef<HTMLDivElement>(null);
  const [pointer, setPointer] = useState({ x: 50, y: 50 });
  const pieces = useMemo(() => {
    const count = Math.max(24, Math.round(70 * fill));
    return Array.from({ length: count }, (_, index) => ({
      name: stickers[index % stickers.length] || stickerNames[index % stickerNames.length],
      left: 8 + ((index * 47) % 84),
      top: 9 + ((index * 67) % 84),
      rotation: -18 + ((index * 29) % 36),
      delay: (index % 12) * -0.22,
      scale: 0.7 + ((index * 13) % 35) / 100,
    }));
  }, [fill, stickers]);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const move = (event: PointerEvent) => { const rect = element.getBoundingClientRect(); setPointer({ x: ((event.clientX - rect.left) / rect.width) * 100, y: ((event.clientY - rect.top) / rect.height) * 100 }); };
    element.addEventListener("pointermove", move);
    return () => element.removeEventListener("pointermove", move);
  }, []);

  if (look === "shapes") return <div ref={host} className={`sticker-flood ${className}`} style={{ "--pointer-x": `${pointer.x}%`, "--pointer-y": `${pointer.y}%`, "--piece-color": color } as CSSProperties}>{pieces.map((piece, index) => <span className="flood-shape" key={index} style={{ left: `${piece.left}%`, top: `${piece.top}%`, animationDelay: `${piece.delay}s`, transform: `rotate(${piece.rotation}deg) scale(${piece.scale})` }} />)}</div>;

  return <div ref={host} className={`sticker-flood ${className}`} style={{ "--pointer-x": `${pointer.x}%`, "--pointer-y": `${pointer.y}%` } as CSSProperties}>{pieces.map((piece, index) => <img draggable={false} className="flood-sticker" key={`${piece.name}-${index}`} src={sticker(piece.name)} alt="" style={{ left: `${piece.left}%`, top: `${piece.top}%`, width: `clamp(42px, ${size * 100}vw, 130px)`, animationDelay: `${piece.delay}s`, transform: `rotate(${piece.rotation}deg) scale(${piece.scale})` }} />)}</div>;
}

export default StickerFlood;
