import { StickerFlood } from "./ui/sticker-flood";
import { Link } from "react-router-dom";

export default function StickerFloodDemo() {
  return <main className="sticker-demo"><header className="sticker-demo-nav"><Link to="/" className="sticker-brand"><span className="sticker-brand-mark">F</span><span>flow<span>.</span>board</span></Link><nav><Link to="/about">About</Link><Link to="/pricing">Pricing</Link><Link to="/faq">FAQ</Link><Link to="/login">Log in</Link><Link className="sticker-cta" to="/signup">Start for free <span>↗</span></Link></nav></header><div className="sticker-demo-title"><p>Let&apos;s Make</p><p>Something <span>Fun.</span></p></div><div className="sticker-demo-actions"><Link to="/signup">Build your workspace <span>↗</span></Link><small>Plan, move, and finish work together.</small></div><StickerFlood look="stickers" fill={0.65} size={0.085} className="sticker-demo-flood" /></main>;
}
