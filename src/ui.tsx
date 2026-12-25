// @ts-nocheck
// Black Diamond screens: solid grouped cards on black, one blue accent for
// votes, amber for Reclaim, system type, Syne only for the big screen titles.
import { useState, useEffect, useRef } from "react";

export const BLUE = "#64D2FF";
export const AMBER = "#FFB340";
export const SYS =
  "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif";
export const TITLE = "'Syne', -apple-system, 'Segoe UI', sans-serif";

export const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@800&display=swap');
@keyframes vf{0%{opacity:0;transform:scale(0.96)}12%{opacity:1;transform:scale(1)}80%{opacity:1}100%{opacity:0;transform:scale(0.98)}}
@keyframes slideUp{0%{transform:translateY(100%)}100%{transform:translateY(0)}}
@keyframes bdFade{0%{opacity:0}100%{opacity:1}}
@keyframes slideProg{0%{width:0%}100%{width:100%}}
*{box-sizing:border-box}
::-webkit-scrollbar{display:none}
.bd-stage{background:#000;min-height:100dvh;display:flex;justify-content:center;align-items:center}
.bd{
  --bg:#000;--card:#1c1c1e;--raise:#2c2c2e;--sep:rgba(120,120,128,.36);
  --tx:#fff;--tx2:rgba(235,235,245,.62);--tx3:rgba(235,235,245,.48);
  --blue:#64d2ff;--blueInk:#64d2ff;--blueTint:rgba(100,210,255,.18);--onBlue:#00202c;
  --amber:#ffb340;--amberInk:#ffb340;--amberTint:rgba(255,179,64,.18);--onAmber:#1c1200;
  --red:#ff6961;--btn:#fff;--btnTx:#000;--bar:rgba(18,18,20,.78);--track:rgba(120,120,128,.24);
  position:relative;width:100%;height:100dvh;overflow:hidden;background:var(--bg);color:var(--tx);
  font-family:${SYS};font-size:17px;line-height:1.35;-webkit-font-smoothing:antialiased;
  display:flex;flex-direction:column;
}
.bd.light{
  --bg:#f2f2f7;--card:#fff;--raise:#e9e9ee;--sep:rgba(60,60,67,.18);
  --tx:#000;--tx2:rgba(60,60,67,.74);--tx3:rgba(60,60,67,.68);
  --blue:#32ade6;--blueInk:#0068a8;--blueTint:rgba(50,173,230,.16);--onBlue:#fff;
  --amber:#ff9f0a;--amberInk:#a05a00;--amberTint:rgba(255,159,10,.18);--onAmber:#241500;
  --red:#d70015;--btn:#000;--btnTx:#fff;--bar:rgba(249,249,251,.8);--track:rgba(120,120,128,.2);
}
@media (min-width:601px){
  .bd-stage{background:#000;padding:20px 0}
  .bd{width:402px;height:min(874px,calc(100dvh - 40px));border-radius:40px;box-shadow:0 0 0 1px #2c2c2e}
}
.bd button{font-family:inherit;color:inherit;transition:transform .2s cubic-bezier(.2,0,0,1),background-color .2s,opacity .2s}
.bd button:active{transform:scale(.97);transition-duration:.1s}
.bd button:focus-visible,.bd input:focus-visible,.bd textarea:focus-visible{outline:2px solid var(--blue);outline-offset:2px}
.bd input::placeholder,.bd textarea::placeholder{color:var(--tx3);opacity:1}
.bd-num{font-variant-numeric:tabular-nums}

.bd-scroll{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;
  padding:calc(env(safe-area-inset-top) + 24px) 20px calc(env(safe-area-inset-bottom) + 112px)}
.bd-head{display:flex;align-items:flex-end;justify-content:space-between;margin-bottom:28px}
.bd-date{font-size:13px;font-weight:600;color:var(--tx2);margin-bottom:4px}
.bd-title{display:flex;align-items:center;gap:10px;margin:0 0 0 -2px;font-family:${TITLE};font-weight:800;font-size:34px;line-height:1.12;letter-spacing:-.02em}
.bd-title i{width:12px;height:12px;background:var(--tx);transform:rotate(45deg);flex:none;margin:2px 2px 0 3px}
.bd-compact{position:absolute;top:0;left:0;right:0;z-index:20;height:calc(env(safe-area-inset-top) + 48px);padding-top:env(safe-area-inset-top);
  display:flex;align-items:center;justify-content:center;font-weight:600;font-size:17px;background:var(--bar);
  -webkit-backdrop-filter:blur(24px) saturate(180%);backdrop-filter:blur(24px) saturate(180%);
  opacity:0;transition:opacity .2s;pointer-events:none}
.bd-compact.on{opacity:1}
.bd-av{border-radius:50%;background:var(--raise);display:flex;align-items:center;justify-content:center;font-weight:600;overflow:hidden;flex:none;border:0;padding:0;color:var(--tx)}
.bd-av img{width:100%;height:100%;object-fit:cover}

.bd-card{background:var(--card);border-radius:20px;padding:20px}
.bd-list{background:var(--card);border-radius:20px;overflow:hidden}
.bd-rule{height:1px;background:var(--sep);margin:20px 0}
.bd-sec{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:32px 4px 10px}
.bd-sec h2{margin:0;font-size:22px;line-height:1.2;font-weight:700;letter-spacing:-.01em}
.bd-sec span{font-size:15px;color:var(--tx2);white-space:nowrap}
.bd-foot{font-size:13px;line-height:1.45;color:var(--tx2);margin:12px 16px 0}
.bd-row{position:relative;display:flex;align-items:center;width:100%;text-align:left;background:none;border:0;padding:12px 16px}
.bd-row+.bd-row::before{content:"";position:absolute;top:0;right:0;left:var(--inset,16px);height:1px;background:var(--sep)}
.bd button.bd-row:active{transform:none;background:var(--raise)}
.bd-name{font-size:17px;font-weight:600;line-height:1.3;overflow-wrap:anywhere}
.bd-sub{font-size:14px;line-height:1.35;color:var(--tx2);margin-top:2px;overflow-wrap:anywhere}
.bd .bd-link{color:var(--blueInk);font-size:17px;font-weight:400;min-height:48px}
.bd-cta{display:block;width:100%;min-height:52px;border:0;border-radius:16px;background:var(--btn);color:var(--btnTx)!important;font-size:17px;font-weight:600}
.bd-cta:disabled{opacity:.4}
.bd-tint{display:block;width:100%;min-height:44px;border:0;border-radius:12px;background:var(--blueTint);color:var(--blueInk)!important;font-size:17px;font-weight:600}
.bd-bar{height:4px;border-radius:4px;background:var(--track);overflow:hidden}
.bd-bar b{display:block;height:100%;border-radius:4px;background:var(--blue);transition:width .5s cubic-bezier(.2,0,0,1)}

.bd-habit{padding:0;touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.bd-habit.press{background:rgba(120,120,128,.12)}
.bd-check{position:relative;flex:none;width:76px;align-self:stretch;min-height:84px;border:0;background:none;padding:0;display:flex;align-items:center;justify-content:center}
.bd-check svg.ring{width:40px;height:40px;transform:rotate(-90deg)}
.bd-check .fill{stroke-dasharray:107;stroke-dashoffset:107;transition:stroke-dashoffset .25s cubic-bezier(.2,0,0,1)}
.bd-habit.press .fill{stroke-dashoffset:0;transition:stroke-dashoffset .55s linear}
.bd-disc{position:absolute;width:36px;height:36px;border-radius:50%;background:var(--blue);display:flex;align-items:center;justify-content:center;transform:scale(.6);opacity:0;transition:transform .3s cubic-bezier(.2,0,0,1),opacity .15s}
.done .bd-disc{transform:scale(1);opacity:1}
.bd-hbody{flex:1;min-width:0;display:flex;align-items:center;gap:12px;border:0;background:none;padding:13px 16px 13px 0;text-align:left}
.bd .bd-hbody:active,.bd .bd-check:active{transform:none}
.bd-days{flex:none;text-align:right;min-width:30px}
.bd-days b{display:block;font-size:17px;font-weight:600;line-height:1.3}
.bd-days span{font-size:13px;color:var(--tx2)}
.bd-ico{flex:none;width:32px;height:32px;border-radius:8px;background:var(--amberTint);color:var(--amberInk);display:flex;align-items:center;justify-content:center;margin-right:14px}
.bd-rbody{flex:1;min-width:0;border:0;background:none;padding:0;text-align:left;min-height:44px}
.bd-pill{position:relative;flex:none;min-width:72px;height:32px;border:0;border-radius:16px;background:var(--raise);font-size:15px;font-weight:600;margin-left:12px;padding:0 14px}
.bd-pill::after{content:"";position:absolute;inset:-6px}
.bd-pill.on{background:var(--amber);color:var(--onAmber)!important}

.bd-nav{position:absolute;left:0;right:0;bottom:0;z-index:20;display:flex;padding:9px 8px calc(env(safe-area-inset-bottom) + 10px);
  background:var(--bar);-webkit-backdrop-filter:blur(24px) saturate(180%);backdrop-filter:blur(24px) saturate(180%);box-shadow:0 -1px 0 var(--sep)}
.bd-nav button{flex:1;min-height:48px;border:0;background:none;padding:2px 0;color:var(--tx2);font-size:11px;font-weight:600;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}
.bd-nav button[aria-current]{color:var(--blueInk)}

.bd-msgs{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:calc(env(safe-area-inset-top) + 24px) 20px 12px}
.bd-compose{flex:none;display:flex;gap:8px;align-items:center;padding:8px 16px 10px;margin-bottom:calc(env(safe-area-inset-bottom) + 69px)}
.bd-field{width:100%;min-height:48px;border:0;border-radius:12px;background:var(--raise);color:var(--tx);font-family:inherit;font-size:17px;padding:0 16px}
.bd-compose .bd-field{min-height:44px;border-radius:22px;background:var(--card)}
.bd-send{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:var(--blue);color:var(--onBlue)!important;display:flex;align-items:center;justify-content:center}
.bd-send:disabled{background:var(--card);color:var(--tx3)!important}
.bd-bub{max-width:78%;padding:9px 14px;border-radius:20px;background:var(--card);font-size:16px;line-height:1.35;white-space:pre-wrap;overflow-wrap:anywhere}
.mine .bd-bub{background:var(--blue);color:var(--onBlue)}
.bd-seg{display:flex;background:var(--track);border-radius:10px;padding:2px;margin-bottom:12px}
.bd-seg button{flex:1;min-height:40px;border:0;border-radius:8px;background:none;font-size:15px;font-weight:600}
.bd-seg button[aria-pressed=true]{background:var(--raise)}
.light .bd-seg button[aria-pressed=true]{background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.14)}
.bd-switch{position:relative;flex:none;width:52px;height:32px;border:0;border-radius:16px;background:var(--track);padding:0}
.bd-switch::after{content:"";position:absolute;top:2px;left:2px;width:28px;height:28px;border-radius:50%;background:#fff;box-shadow:0 2px 5px rgba(0,0,0,.25);transition:transform .25s cubic-bezier(.2,0,0,1)}
.bd-switch[aria-checked=true]{background:var(--blue)}
.bd-switch[aria-checked=true]::after{transform:translateX(20px)}
.bd .bd-switch:active{transform:none}
.bd-toast{position:absolute;left:20px;right:20px;bottom:calc(env(safe-area-inset-bottom) + 88px);z-index:99;display:flex;justify-content:center;pointer-events:none;opacity:0;transform:translateY(8px);transition:opacity .2s,transform .3s cubic-bezier(.2,0,0,1)}
.bd-toast.on{opacity:1;transform:none}
.bd-toast span{background:var(--btn);color:var(--btnTx);border-radius:20px;padding:10px 18px;font-size:15px;font-weight:600;text-align:center}

@media (prefers-reduced-motion:reduce){
  .bd *,.bd *::before,.bd *::after{animation-name:bdFade!important;animation-duration:.2s!important;transition-property:opacity,background-color,color,stroke-dashoffset!important}
}
@media (prefers-reduced-transparency:reduce){.bd-nav,.bd-compact{background:var(--card);-webkit-backdrop-filter:none;backdrop-filter:none}}
@media (prefers-contrast:more){.bd{--tx2:var(--tx);--tx3:var(--tx);--sep:currentColor}}
`;

/* ---------- data helpers ---------- */
const pad2 = (n) => String(n).padStart(2, "0");
const keyOf = (d) =>
  d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
const ago = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
};
const DOW2 = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const DOW1 = ["S", "M", "T", "W", "T", "F", "S"];
const logOf = (h) => h.log || h.guarded || {};
const plural = (n, w) => n + " " + w + (n === 1 ? "" : "s");

// A day with nothing scheduled neither breaks a streak nor adds to it.
export function streakBy(hit, due) {
  let s = 0;
  for (let i = 0; i < 400; i++) {
    if (hit(i)) s++;
    else if (i > 0 && due(i)) break;
  }
  return s;
}
export function dueOn(h, d) {
  return !h.days || !h.days.length || h.days.indexOf(DOW2[d.getDay()]) >= 0;
}
function streakOf(h) {
  const log = logOf(h);
  return streakBy(
    (i) => !!log[keyOf(ago(i))],
    (i) => dueOn(h, ago(i))
  );
}
function votesOn(items, n) {
  const k = keyOf(ago(n));
  return items.filter((h) => logOf(h)[k]).length;
}
// Only days the habit existed and was scheduled count, and today is not a miss until it is over.
function record(h, span = 14) {
  const log = logOf(h);
  const born = h.createdAt ? keyOf(new Date(h.createdAt)) : null;
  let done = 0;
  let total = 0;
  for (let i = 0; i < span; i++) {
    const d = ago(i);
    const k = keyOf(d);
    if (log[k]) {
      done++;
      total++;
      continue;
    }
    if (i === 0) continue;
    if (born && k < born) continue;
    if (h.days && h.days.length && h.days.indexOf(DOW2[d.getDay()]) < 0)
      continue;
    total++;
  }
  return {
    done,
    total,
    missed: total - done,
    pct: total ? Math.round((done / total) * 100) : null,
  };
}
function becoming(identity) {
  let s = String(identity || "")
    .trim()
    .replace(/[.\s]+$/, "");
  if (!s) return "";
  s = s
    .replace(/^(i|we)\s*(am|are|'m|’m|'re|’re)\s+(becoming\s+)?/i, "")
    .replace(/^(becoming|to be|be)\s+/i, "");
  return "becoming " + s;
}
function initials(name) {
  const p = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!p.length) return "?";
  return (
    (p[0][0] || "") + (p.length > 1 ? p[p.length - 1][0] : "")
  ).toUpperCase();
}
function listNames(a) {
  if (a.length < 2) return a.join("");
  if (a.length === 2) return a[0] + " and " + a[1];
  return a.slice(0, 2).join(", ") + " and " + plural(a.length - 2, "other");
}

/* ---------- icons ---------- */
const Svg = ({ s = 24, w = 1.7, children }) => (
  <svg
    width={s}
    height={s}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={w}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);
const ICONS = {
  today: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.2 12.3l2.6 2.6 5-5.4" />
    </>
  ),
  group: (
    <>
      <circle cx="9" cy="8.5" r="3.5" />
      <path d="M2.8 19.5c.4-3.6 2.8-5.6 6.2-5.6s5.8 2 6.2 5.6" />
      <circle cx="17" cy="9" r="2.6" />
      <path d="M17.6 14c2.200.3 3.500 1.900 3.700 4.300" />
    </>
  ),
  chat: (
    <path d="M5.500 4h13A2.500 2.500 0 0121 6.500v8a2.500 2.500 0 01-2.500 2.500H9.500L5 20.500V17A2 2 0 013 15V6.500A2.500 2.500 0 015.500 4z" />
  ),
  progress: <path d="M3 20.500h18M6 17v-5M11 17V4M16 17V8M20.500 17v-3" />,
  settings: (
    <>
      <circle cx="12" cy="12" r="3.200" />
      <path d="M12 2.800v2.400M12 18.800v2.400M2.800 12h2.400M18.800 12h2.400M5.500 5.500l1.700 1.700M16.800 16.800l1.700 1.700M18.500 5.500l-1.700 1.700M7.200 16.800l-1.700 1.700" />
    </>
  ),
  moon: <path d="M19 14.500A8 8 0 019.500 5 7.500 7.500 0 1019 14.500z" />,
  food: (
    <>
      <path d="M4.500 10.500a7.500 5.500 0 0115 0z" />
      <path d="M3.800 13.800h16.400M5 17h14l-.7 1.600a2 2 0 01-1.800 1.200h-9a2 2 0 01-1.800-1.200z" />
    </>
  ),
  phone: (
    <>
      <rect x="7" y="3" width="10" height="18" rx="2.500" />
      <path d="M11 17.800h2" />
    </>
  ),
  drink: (
    <path d="M5 4h14l-1.600 15a1.500 1.500 0 01-1.500 1.300H8.100A1.500 1.500 0 016.600 19zM5.700 10h12.600" />
  ),
  shield: (
    <path d="M12 3l7 2.600v5.600c0 4.400-2.900 7.900-7 9.800-4.100-1.900-7-5.400-7-9.800V5.600z" />
  ),
};
function reclaimIcon(h) {
  const bp = h.blueprint || {};
  const s = (h.name + " " + (bp.oldBehavior || "")).toLowerCase();
  if (
    /phone|scroll|screen|social|tiktok|instagram|youtube|gaming|video game/.test(
      s
    )
  )
    return "phone";
  if (/food|junk|sugar|eat|snack|candy|fast food|dessert/.test(s))
    return "food";
  if (/drink|alcohol|beer|soda|vap|smok/.test(s)) return "drink";
  if (/night|sleep|bed|late|rest/.test(s)) return "moon";
  return "shield";
}

function Avatar({ name, src, size = 36 }) {
  return (
    <span
      className="bd-av"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
    >
      {src ? <img src={src} alt="" /> : initials(name)}
    </span>
  );
}

/* ---------- screen shell ---------- */
function Head({ title, name, avatar, onAvatar }) {
  return (
    <header className="bd-head">
      <div>
        <div className="bd-date">
          {new Date().toLocaleDateString("en", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </div>
        <h1 className="bd-title">
          <i />
          {title}
        </h1>
      </div>
      <button
        className="bd-av"
        aria-label="Open settings"
        onClick={onAvatar}
        style={{ width: 40, height: 40, fontSize: 15 }}
      >
        {avatar ? <img src={avatar} alt="" /> : initials(name)}
      </button>
    </header>
  );
}
export function Screen({ title, children, ...head }) {
  const [small, setSmall] = useState(false);
  return (
    <>
      <div className={"bd-compact" + (small ? " on" : "")} aria-hidden="true">
        {title}
      </div>
      <main
        className="bd-scroll"
        onScroll={(e) => setSmall(e.currentTarget.scrollTop > 64)}
      >
        <Head title={title} {...head} />
        {children}
      </main>
    </>
  );
}
export function Nav({ tab, setTab }) {
  return (
    <nav className="bd-nav">
      {[
        ["today", "Today"],
        ["group", "Squad"],
        ["chat", "Chat"],
        ["progress", "Progress"],
        ["settings", "Settings"],
      ].map(([v, l]) => (
        <button
          key={v}
          aria-current={tab === v ? "page" : undefined}
          onClick={() => setTab(v)}
        >
          <Svg>{ICONS[v]}</Svg>
          {l}
        </button>
      ))}
    </nav>
  );
}
export function Toast({ text, on }) {
  return (
    <div className={"bd-toast" + (on ? " on" : "")} role="status">
      <span>{text}</span>
    </div>
  );
}
const Section = ({ title, right }) => (
  <div className="bd-sec">
    <h2>{title}</h2>
    {right ? <span className="bd-num">{right}</span> : null}
  </div>
);

/* ---------- Today ---------- */
const HOLD_MS = 550;
function HabitRow({ h, onDone, onUndo, onDetail, onHint }) {
  const done = !!logOf(h)[keyOf(new Date())];
  const [press, setPress] = useState(false);
  const timer = useRef(null);
  const start = useRef(null);
  const held = useRef(false);
  const cancel = () => {
    clearTimeout(timer.current);
    setPress(false);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  const down = (e) => {
    held.current = false;
    if (done || (e.pointerType === "mouse" && e.button !== 0)) return;
    start.current = [e.clientX, e.clientY];
    setPress(true);
    timer.current = setTimeout(() => {
      held.current = true;
      setPress(false);
      if (navigator.vibrate) navigator.vibrate(12);
      onDone();
    }, HOLD_MS);
  };
  const move = (e) => {
    if (
      press &&
      start.current &&
      Math.hypot(e.clientX - start.current[0], e.clientY - start.current[1]) >
        10
    )
      cancel();
  };
  const tap = (fn) => (e) => {
    if (held.current) {
      held.current = false;
      return;
    }
    fn(e);
  };
  const s = streakOf(h);
  const id = becoming(h.identity);
  const cue = [String(h.stack || "").trim(), h.amount]
    .filter(Boolean)
    .join(", ");
  const sub = [cue ? cue[0].toUpperCase() + cue.slice(1) : "", id]
    .filter(Boolean)
    .join(" · ");
  return (
    <div
      className={
        "bd-row bd-habit" + (press ? " press" : "") + (done ? " done" : "")
      }
      style={{ "--inset": "76px" }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onContextMenu={(e) => e.preventDefault()}
    >
      <button
        className="bd-check"
        aria-pressed={done}
        aria-label={(done ? "Undo " : "Log ") + h.name}
        onClick={tap((e) =>
          done ? onUndo() : e.detail === 0 ? onDone() : onHint()
        )}
      >
        <svg
          className="ring"
          viewBox="0 0 40 40"
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
        >
          <circle
            cx="20"
            cy="20"
            r="17"
            stroke="var(--sep)"
            style={{ opacity: done ? 0 : 1 }}
          />
          <circle
            className="fill"
            cx="20"
            cy="20"
            r="17"
            stroke="var(--blue)"
          />
        </svg>
        <span className="bd-disc" style={{ color: "var(--onBlue)" }}>
          <Svg s={20} w={2.6}>
            <path d="M6.500 12.500l3.700 3.700 7.300-8" />
          </Svg>
        </span>
      </button>
      <button className="bd-hbody" onClick={tap(onDetail)}>
        <span style={{ flex: 1, minWidth: 0 }}>
          <span className="bd-name" style={{ display: "block" }}>
            {h.name}
          </span>
          {sub ? (
            <span className="bd-sub" style={{ display: "block" }}>
              {sub}
            </span>
          ) : null}
        </span>
        <span className="bd-days bd-num">
          <b>{s}</b>
          <span>{s === 1 ? "day" : "days"}</span>
        </span>
      </button>
    </div>
  );
}

export function Today({
  habits: every,
  anti,
  isCaptain,
  canAdd,
  onMap,
  card,
  hasSquad,
  doHabit,
  undoHabit,
  doGuard,
  doBreak,
  onDetail,
  onBuild,
  onReclaim,
  onCheckin,
  toast,
}) {
  const today = keyOf(new Date());
  // The captain picks the days, so only today's habits ask for a vote.
  const habits = every.filter((h) => dueOn(h, new Date()) || logOf(h)[today]);
  const resting = every.filter((h) => habits.indexOf(h) < 0);
  const all = [...habits, ...anti];
  const everything = [...every, ...anti];
  const done = habits.filter((h) => logOf(h)[today]).length;
  const held = anti.filter((h) => logOf(h)[today]).length;
  const votes = done + held;
  const left = all.length - votes;
  const streak = streakBy(
    (i) => votesOn(everything, i) > 0,
    (i) => everything.some((h) => dueOn(h, ago(i)))
  );
  const now = new Date();
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - now.getDay() + i);
    return d;
  });
  const R = 52;
  const C = 2 * Math.PI * R;
  const p = all.length ? votes / all.length : 0;
  return (
    <>
      <section className="bd-card">
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              position: "relative",
              width: 118,
              height: 118,
              flex: "none",
            }}
          >
            <svg
              width="118"
              height="118"
              viewBox="0 0 118 118"
              fill="none"
              style={{ transform: "rotate(-90deg)", display: "block" }}
              aria-hidden="true"
            >
              <circle
                cx="59"
                cy="59"
                r={R}
                stroke="var(--track)"
                strokeWidth="12"
              />
              <circle
                cx="59"
                cy="59"
                r={R}
                stroke="var(--blue)"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - p)}
                style={{
                  opacity: p ? 1 : 0,
                  transition:
                    "stroke-dashoffset .6s cubic-bezier(.2,0,0,1), opacity .2s",
                }}
              />
            </svg>
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                className="bd-num"
                style={{
                  fontSize: 30,
                  fontWeight: 700,
                  lineHeight: 1.1,
                  letterSpacing: "-.02em",
                }}
              >
                {votes}
                <span
                  style={{ fontSize: 20, fontWeight: 600, color: "var(--tx2)" }}
                >
                  /{all.length}
                </span>
              </div>
              <div
                style={{ fontSize: 13, fontWeight: 500, color: "var(--tx2)" }}
              >
                votes today
              </div>
            </div>
          </div>
          <div style={{ minWidth: 0 }}>
            <div
              className="bd-num"
              style={{
                fontSize: 44,
                fontWeight: 700,
                lineHeight: 1,
                letterSpacing: "-.02em",
              }}
            >
              {streak}
            </div>
            <div style={{ fontSize: 17, fontWeight: 600, marginTop: 2 }}>
              day streak
            </div>
            <div style={{ fontSize: 15, color: "var(--tx2)", marginTop: 6 }}>
              {!all.length
                ? every.length
                  ? "Nothing scheduled today"
                  : "Your habits will show up here"
                : left === 0
                ? "Every vote is in for today"
                : plural(left, "vote") + " left to close out today"}
            </div>
          </div>
        </div>
        <div className="bd-rule" />
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            margin: "0 4px",
          }}
        >
          {week.map((d, i) => {
            const k = keyOf(d);
            const isT = k === today;
            const future = k > today;
            const hit = everything.some((h) => logOf(h)[k]);
            return (
              <div key={i} style={{ width: 36, textAlign: "center" }}>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: "var(--tx2)",
                    marginBottom: 6,
                  }}
                >
                  {DOW1[i]}
                </div>
                <div
                  className="bd-num"
                  style={{
                    width: 32,
                    height: 32,
                    margin: "0 auto",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 16,
                    fontWeight: 600,
                    background: isT ? "var(--btn)" : "none",
                    color: isT
                      ? "var(--btnTx)"
                      : future
                      ? "var(--tx3)"
                      : "var(--tx)",
                  }}
                >
                  {d.getDate()}
                </div>
                <div
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: "50%",
                    margin: "5px auto 0",
                    background: hit ? "var(--blue)" : "none",
                  }}
                />
              </div>
            );
          })}
        </div>
      </section>
      {card}

      {every.length || !isCaptain || canAdd ? (
        <>
          <Section
            title="Habits"
            right={habits.length ? done + " of " + habits.length : ""}
          />
          <div className="bd-list">
            {habits.map((h) => (
              <HabitRow
                key={h.id}
                h={h}
                onDone={() => doHabit(h.id)}
                onUndo={() => undoHabit(h.id)}
                onDetail={() => onDetail(h, false)}
                onHint={() => toast("Press and hold to log")}
              />
            ))}
            {!habits.length && (every.length || !isCaptain) ? (
              <div className="bd-row" style={{ padding: 20 }}>
                <span className="bd-sub" style={{ margin: 0 }}>
                  {every.length
                    ? "Nothing scheduled today. Rest is part of the plan."
                    : "Your captain is still setting the goal. Your habits show up here once it's shared."}
                </span>
              </div>
            ) : null}
            {canAdd ? (
              <button className="bd-row bd-link" onClick={onBuild}>
                Add a habit
              </button>
            ) : null}
            {onMap ? (
              <button className="bd-row bd-link" onClick={onMap}>
                Change the plan
              </button>
            ) : null}
          </div>
          {habits.length ? (
            <p className="bd-foot">
              Press and hold to log. Every log is a vote for who you're
              becoming.
            </p>
          ) : null}
          {resting.length ? (
            <p className="bd-foot">
              Not today: {resting.map((h) => h.name).join(", ")}
            </p>
          ) : null}
        </>
      ) : null}
      {anti.length || isCaptain ? (
        <>
          <Section
            title="Reclaim"
            right={anti.length ? held + " of " + anti.length + " held" : ""}
          />
          <div className="bd-list">
            {anti.map((h) => {
              const on = !!logOf(h)[today];
              return (
                <div
                  className="bd-row"
                  key={h.id}
                  style={{ "--inset": "62px" }}
                >
                  <span className="bd-ico">
                    <Svg s={20}>{ICONS[reclaimIcon(h)]}</Svg>
                  </span>
                  <button
                    className="bd-rbody"
                    onClick={() => onDetail(h, true)}
                  >
                    <span className="bd-name" style={{ display: "block" }}>
                      {h.name}
                    </span>
                    {h.conflict ? (
                      <span className="bd-sub" style={{ display: "block" }}>
                        {h.conflict}
                      </span>
                    ) : null}
                  </button>
                  <button
                    className={"bd-pill" + (on ? " on" : "")}
                    aria-pressed={on}
                    aria-label={(on ? "Held: " : "Hold: ") + h.name}
                    onClick={() => (on ? doBreak(h.id) : doGuard(h.id))}
                  >
                    {on ? "Held" : "Hold"}
                  </button>
                </div>
              );
            })}
            {isCaptain ? (
              <button className="bd-row bd-link" onClick={onReclaim}>
                Reclaim a habit
              </button>
            ) : null}
          </div>
        </>
      ) : null}

      {hasSquad && all.length ? (
        <button
          className="bd-cta"
          style={{ marginTop: 28 }}
          onClick={() => {
            const parts = [];
            if (habits.length)
              parts.push(
                (done === habits.length
                  ? "All " + done
                  : done + " of " + habits.length) + " habits"
              );
            if (anti.length) parts.push(plural(held, "reclaim") + " held");
            onCheckin(parts.join(" · "));
          }}
        >
          Send check-in to squad
        </button>
      ) : null}
    </>
  );
}

/* ---------- Squad ---------- */
export function SquadForm({
  choice,
  setChoice,
  name,
  setName,
  code,
  setCode,
  onSubmit,
}) {
  const create = choice === "create";
  return (
    <div className="bd-card">
      <div style={{ fontSize: 20, fontWeight: 700 }}>
        Get your squad together
      </div>
      <div className="bd-sub" style={{ margin: "4px 0 16px", fontSize: 15 }}>
        Start a squad and share the code, or join one with a code you were
        given.
      </div>
      <div className="bd-seg">
        <button aria-pressed={create} onClick={() => setChoice("create")}>
          Create
        </button>
        <button aria-pressed={!create} onClick={() => setChoice("join")}>
          Join
        </button>
      </div>
      {create ? (
        <input
          className="bd-field"
          aria-label="Squad name"
          placeholder="Squad name"
          maxLength={24}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      ) : (
        <input
          className="bd-field"
          aria-label="Invite code"
          placeholder="Invite code"
          autoCapitalize="characters"
          autoCorrect="off"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
        />
      )}
      <button
        className="bd-cta"
        style={{ marginTop: 12 }}
        disabled={!(create ? name : code).trim()}
        onClick={onSubmit}
      >
        {create ? "Create squad" : "Join squad"}
      </button>
    </div>
  );
}

export function Squad({
  onPerson,
  goal,
  group,
  members,
  messages,
  myAvatar,
  onNudge,
  onCopy,
}) {
  const [all, setAll] = useState(false);
  const ranked = [...members].sort(
    (a, b) => b.pct - a.pct || b.streak - a.streak
  );
  const n = ranked.length;
  const inToday = ranked.filter((m) => m.today).length;
  const avg = n ? Math.round(ranked.reduce((s, m) => s + m.pct, 0) / n) : 0;
  const caps = ranked.filter((m) => m.isCap).map((m) => m.name);
  const top = all ? ranked : ranked.slice(0, 8);
  const me = ranked.findIndex((m) => m.isYou);
  const rows = !all && me >= 8 ? [...top.slice(0, 7), ranked[me]] : top;
  const slipped = ranked.filter(
    (m) => m.votes > 0 && m.missedYesterday && !m.today && !m.isYou
  );
  const missed = slipped.map((m) => m.name);
  const today = keyOf(new Date());
  const seen = {};
  const checkins = [...messages].reverse().filter((m) => {
    if (
      m.kind !== "checkin" ||
      keyOf(new Date(m.created_at)) !== today ||
      seen[m.user_id]
    )
      return false;
    seen[m.user_id] = 1;
    return true;
  });
  const who = (id) => ranked.find((m) => m.id === id) || {};
  return (
    <>
      <section className="bd-card">
        <div
          style={{
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: "-.01em",
            lineHeight: 1.25,
          }}
        >
          {group.name}
        </div>
        <div style={{ fontSize: 15, color: "var(--tx2)", marginTop: 6 }}>
          “{group.identity || "We show up for each other, every single day."}”
        </div>
        <div style={{ fontSize: 13, color: "var(--tx2)", marginTop: 6 }}>
          {[
            plural(Math.max(1, n), "member"),
            caps.length ? "Captain " + caps.join(" and ") : "",
            group.code ? "Code " + group.code : "",
          ]
            .filter(Boolean)
            .join(" · ")}
        </div>
        <div className="bd-rule" style={{ margin: "16px 0" }} />
        <div style={{ display: "flex" }}>
          {[
            [
              <>
                {inToday}
                <span style={{ fontSize: 20, color: "var(--tx2)" }}>/{n}</span>
              </>,
              "checked in today",
            ],
            [avg + "%", "consistency this week"],
          ].map(([v, l], i) => (
            <div key={i} style={{ flex: 1 }}>
              <div
                className="bd-num"
                style={{
                  fontSize: 28,
                  fontWeight: 700,
                  letterSpacing: "-.02em",
                  lineHeight: 1.2,
                }}
              >
                {v}
              </div>
              <div style={{ fontSize: 13, color: "var(--tx2)" }}>{l}</div>
            </div>
          ))}
        </div>
      </section>

      {goal}

      {n <= 1 ? (
        <section className="bd-card" style={{ marginTop: 20 }}>
          <div className="bd-name">Bring your people in</div>
          <div
            className="bd-sub"
            style={{ fontSize: 15, margin: "4px 0 14px" }}
          >
            It's just you so far. Send your code to anyone you want in{" "}
            {group.name}.
          </div>
          <button className="bd-tint" onClick={onCopy}>
            Copy invite code
          </button>
        </section>
      ) : null}

      <Section title="Leaderboard" right="Last 7 days" />
      <div className="bd-list">
        {rows.map((m) => {
          const Row = m.isYou ? "div" : "button";
          return (
            <Row
              onClick={m.isYou ? undefined : () => onPerson(m)}
              className="bd-row"
              key={m.id}
              style={{
                "--inset": "96px",
                padding: "11px 16px",
                background: m.isYou ? "var(--blueTint)" : undefined,
              }}
            >
              <span
                className="bd-num"
                style={{
                  width: 32,
                  flex: "none",
                  fontSize: 15,
                  fontWeight: 600,
                  color: m.isYou ? "var(--blueInk)" : "var(--tx2)",
                }}
              >
                {ranked.indexOf(m) + 1}
              </span>
              <Avatar name={m.name} src={m.isYou ? myAvatar : null} />
              <div style={{ flex: 1, minWidth: 0, margin: "0 12px" }}>
                <div className="bd-name">
                  {m.name}
                  {m.isYou ? " (You)" : ""}
                </div>
                <div style={{ fontSize: 13, color: "var(--tx2)" }}>
                  {m.streak
                    ? m.streak + "-day streak"
                    : m.votes > 0 && m.missedYesterday
                    ? "Missed yesterday"
                    : "No streak yet"}
                </div>
              </div>
              <div style={{ width: 56, flex: "none", textAlign: "right" }}>
                <div
                  className="bd-num"
                  style={{ fontSize: 17, fontWeight: 600, marginBottom: 5 }}
                >
                  {m.pct}%
                </div>
                <div className="bd-bar">
                  <b
                    style={{
                      width: m.pct + "%",
                      background: m.isYou ? "var(--blue)" : "var(--tx)",
                    }}
                  />
                </div>
              </div>
            </Row>
          );
        })}
        {n > 8 ? (
          <button className="bd-row bd-link" onClick={() => setAll(!all)}>
            {all ? "Show fewer" : "Show all " + n}
          </button>
        ) : null}
      </div>

      {n > 1 ? (
        <section className="bd-card" style={{ marginTop: 28 }}>
          <div className="bd-name">Get back to it</div>
          <div className="bd-sub" style={{ fontSize: 15 }}>
            {missed.length
              ? listNames(missed) +
                " missed yesterday. A check-in today keeps it to once."
              : "Nobody needs a nudge right now. Keep it that way."}
          </div>
          {missed.length ? (
            <button
              className="bd-tint"
              style={{ marginTop: 14 }}
              onClick={() => onNudge(slipped)}
            >
              Send a nudge
            </button>
          ) : null}
        </section>
      ) : null}

      <Section title="Today's check-ins" />
      <div className="bd-list">
        {checkins.length ? (
          checkins.map((c) => (
            <div className="bd-row" key={c.id} style={{ "--inset": "64px" }}>
              <Avatar
                name={who(c.user_id).name || "Member"}
                src={who(c.user_id).isYou ? myAvatar : null}
              />
              <div style={{ flex: 1, minWidth: 0, margin: "0 12px" }}>
                <div className="bd-name">{who(c.user_id).name || "Member"}</div>
                <div className="bd-sub" style={{ marginTop: 0 }}>
                  {c.body}
                </div>
              </div>
              <span
                className="bd-num"
                style={{ fontSize: 14, color: "var(--tx2)" }}
              >
                {new Date(c.created_at).toLocaleTimeString("en", {
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </span>
            </div>
          ))
        ) : (
          <div className="bd-row" style={{ padding: 20 }}>
            <span className="bd-sub" style={{ margin: 0, fontSize: 15 }}>
              No check-ins yet today. Send the first one from Today.
            </span>
          </div>
        )}
      </div>
    </>
  );
}

/* ---------- Progress ---------- */
const STONES = [10, 25, 50, 100, 250, 500, 1000, 2500, 5000];
export function Progress({ habits, anti, past, onDetail }) {
  const all = [...habits, ...anti];
  const total = all.reduce(
    (s, h) => s + Object.values(logOf(h)).filter(Boolean).length,
    past || 0
  );
  const next =
    STONES.find((m) => m > total) || (Math.floor(total / 5000) + 1) * 5000;
  const days = Array.from({ length: 14 }, (_, i) => ({
    d: ago(13 - i),
    v: votesOn(all, 13 - i),
  }));
  const sum = (a) => a.reduce((s, x) => s + x.v, 0);
  const max = Math.max(1, ...days.map((x) => x.v));
  const rec = habits
    .map((h) => ({ h, r: record(h) }))
    .sort((a, b) => (b.r.pct || 0) - (a.r.pct || 0));
  return (
    <>
      <section className="bd-card">
        <div style={{ fontSize: 15, fontWeight: 500, color: "var(--tx2)" }}>
          Total votes
        </div>
        <div
          className="bd-num"
          style={{
            display: "inline-block",
            fontSize: 72,
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: "-.03em",
            paddingRight: 4,
            background: "linear-gradient(180deg,var(--tx) 5%,var(--blue) 75%)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          {total}
        </div>
        <div style={{ fontSize: 15, color: "var(--tx2)" }}>
          votes for who you're becoming
        </div>
        <div className="bd-rule" />
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 15,
            marginBottom: 10,
          }}
        >
          <span style={{ fontWeight: 600 }}>Next milestone: {next}</span>
          <span style={{ color: "var(--tx2)" }}>{next - total} to go</span>
        </div>
        <div className="bd-bar" style={{ height: 8 }}>
          <b style={{ width: (total / next) * 100 + "%" }} />
        </div>
      </section>

      <section className="bd-card" style={{ marginTop: 28 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
          }}
        >
          <span
            className="bd-num"
            style={{ fontSize: 28, fontWeight: 700, letterSpacing: "-.02em" }}
          >
            {sum(days.slice(7))}
          </span>
          <span style={{ fontSize: 13, color: "var(--tx2)" }}>
            Last week: {sum(days.slice(0, 7))}
          </span>
        </div>
        <div style={{ fontSize: 13, color: "var(--tx2)" }}>votes this week</div>
        <div style={{ display: "flex", gap: 5, marginTop: 24 }}>
          {days.map((x, i) => (
            <div
              key={i}
              style={{ flex: 1, textAlign: "center" }}
              title={plural(x.v, "vote")}
            >
              <div
                style={{ height: 98, display: "flex", alignItems: "flex-end" }}
              >
                <div
                  style={{
                    width: "100%",
                    height: x.v ? Math.max(8, (x.v / max) * 98) : 4,
                    borderRadius: x.v ? 5 : 2,
                    background: x.v
                      ? i < 7
                        ? "var(--sep)"
                        : "var(--blue)"
                      : "var(--track)",
                  }}
                />
              </div>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 500,
                  color: "var(--tx2)",
                  marginTop: 8,
                }}
              >
                {DOW1[x.d.getDay()]}
              </div>
            </div>
          ))}
        </div>
      </section>

      {rec.length ? (
        <>
          <Section title="Habits" right="Last 14 days" />
          <div className="bd-list">
            {rec.map(({ h, r }) => (
              <button
                className="bd-row"
                key={h.id}
                style={{ display: "block", padding: "14px 16px" }}
                onClick={() => onDetail(h, false)}
              >
                <span
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 12,
                    marginBottom: 8,
                  }}
                >
                  <span className="bd-name">{h.name}</span>
                  <span className="bd-num" style={{ fontWeight: 600 }}>
                    {r.pct === null ? "New" : r.pct + "%"}
                  </span>
                </span>
                <span className="bd-bar" style={{ display: "block" }}>
                  <b style={{ width: (r.pct || 0) + "%" }} />
                </span>
                <span
                  style={{
                    display: "block",
                    fontSize: 13,
                    color: "var(--tx2)",
                    marginTop: 8,
                  }}
                >
                  {r.pct === null
                    ? "First log goes here"
                    : (r.missed ? r.missed + " missed" : "No misses") +
                      " in " +
                      plural(r.total, "day")}
                </span>
              </button>
            ))}
          </div>
        </>
      ) : null}

      {anti.length ? (
        <>
          <Section title="Reclaim" right="Last 14 days" />
          <div className="bd-list">
            {anti.map((h) => {
              const r = record(h);
              return (
                <button
                  className="bd-row"
                  key={h.id}
                  style={{ "--inset": "62px" }}
                  onClick={() => onDetail(h, true)}
                >
                  <span className="bd-ico">
                    <Svg s={20}>{ICONS[reclaimIcon(h)]}</Svg>
                  </span>
                  <span className="bd-name" style={{ flex: 1 }}>
                    {h.name}
                  </span>
                  <span
                    className="bd-num"
                    style={{
                      color: "var(--tx2)",
                      whiteSpace: "nowrap",
                      marginLeft: 12,
                    }}
                  >
                    {r.pct === null ? "New" : r.pct + "% held"}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      ) : null}
      <p className="bd-foot" style={{ margin: "28px 4px 0" }}>
        Results take longer than effort. Keep voting.
      </p>
    </>
  );
}

/* ---------- Chat ---------- */
export function Chat({
  group,
  messages,
  members,
  myId,
  value,
  setValue,
  onSend,
  onMessage,
  head,
}) {
  const box = useRef(null);
  const [small, setSmall] = useState(false);
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [messages.length]);
  const send = () => {
    const t = value.trim();
    if (!t) return;
    setValue("");
    onSend(t);
  };
  const nameOf = (id) =>
    (members.find((m) => m.id === id) || {}).name || "Member";
  return (
    <>
      <div className={"bd-compact" + (small ? " on" : "")} aria-hidden="true">
        {group.name}
      </div>
      <main
        className="bd-msgs"
        ref={box}
        onScroll={(e) => setSmall(e.currentTarget.scrollTop > 64)}
      >
        <Head title="Chat" {...head} />
        {!messages.length ? (
          <div
            className="bd-card"
            style={{ color: "var(--tx2)", fontSize: 15 }}
          >
            No messages yet. Say something to {group.name}.
          </div>
        ) : null}
        {messages.map((m, i) => {
          const prev = messages[i - 1];
          const mine = m.user_id === myId;
          const d = new Date(m.created_at);
          const newDay = !prev || keyOf(new Date(prev.created_at)) !== keyOf(d);
          const first =
            newDay || prev.user_id !== m.user_id || prev.kind === "checkin";
          return (
            <div key={m.id}>
              {newDay ? (
                <div
                  style={{
                    textAlign: "center",
                    fontSize: 13,
                    fontWeight: 600,
                    color: "var(--tx2)",
                    margin: "20px 0 12px",
                  }}
                >
                  {keyOf(d) === keyOf(new Date())
                    ? "Today"
                    : d.toLocaleDateString("en", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      })}
                </div>
              ) : null}
              {m.kind === "checkin" ? (
                <button
                  className="bd-sys"
                  onClick={() => onMessage(m, nameOf(m.user_id), mine)}
                >
                  <b style={{ fontWeight: 600, color: "var(--tx)" }}>
                    {mine ? "You" : nameOf(m.user_id)}
                  </b>{" "}
                  checked in. {m.body}
                </button>
              ) : (
                <div
                  className={mine ? "mine" : ""}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: mine ? "flex-end" : "flex-start",
                    marginTop: first ? 12 : 3,
                  }}
                >
                  {first && !mine ? (
                    <span
                      style={{
                        fontSize: 13,
                        color: "var(--tx2)",
                        margin: "0 0 3px 14px",
                      }}
                    >
                      {nameOf(m.user_id)}
                    </span>
                  ) : null}
                  <button
                    className="bd-bub tap"
                    onClick={() => onMessage(m, nameOf(m.user_id), mine)}
                  >
                    {m.body}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </main>
      <form
        className="bd-compose"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <input
          className="bd-field"
          aria-label="Message"
          placeholder="Message your squad"
          enterKeyHint="send"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <button className="bd-send" aria-label="Send" disabled={!value.trim()}>
          <Svg s={22} w={2.2}>
            <path d="M12 19V5.500M6 11l6-6 6 6" />
          </Svg>
        </button>
      </form>
    </>
  );
}

/* ---------- Settings ---------- */
export function Settings({
  name,
  avatar,
  group,
  isCaptain,
  memberCount,
  dark,
  setDark,
  onPhoto,
  onCopy,
  onSignOut,
  onDelete,
  onContact,
  onLeave,
  lists,
  form,
}) {
  const Val = ({ children }) => (
    <span style={{ color: "var(--tx2)", marginLeft: 12, textAlign: "right" }}>
      {children}
    </span>
  );
  const row = { minHeight: 52, justifyContent: "space-between" };
  return (
    <>
      <div className="bd-list">
        <button className="bd-row" style={{ padding: 16 }} onClick={onPhoto}>
          <Avatar name={name} src={avatar} size={60} />
          <span style={{ flex: 1, marginLeft: 16 }}>
            <span style={{ display: "block", fontSize: 20, fontWeight: 700 }}>
              {name || "You"}
            </span>
            <span className="bd-sub" style={{ display: "block" }}>
              {group
                ? (isCaptain ? "Captain" : "Member") + ", " + group.name
                : "No squad yet"}
            </span>
            <span
              style={{
                display: "block",
                fontSize: 15,
                color: "var(--blueInk)",
                marginTop: 4,
              }}
            >
              {avatar ? "Change photo" : "Add photo"}
            </span>
          </span>
        </button>
      </div>

      <Section title="Squad" />
      {group ? (
        <div className="bd-list">
          <div className="bd-row" style={row}>
            <span>Name</span>
            <Val>{group.name}</Val>
          </div>
          <div className="bd-row" style={row}>
            <span>Members</span>
            <Val>{memberCount}</Val>
          </div>
          <div className="bd-row" style={row}>
            <span>Invite code</span>
            <Val>{group.code}</Val>
          </div>
          <button className="bd-row bd-link" onClick={onCopy}>
            Copy invite code
          </button>
          {!isCaptain ? (
            <button
              className="bd-row bd-link"
              style={{ color: "var(--red)" }}
              onClick={onLeave}
            >
              Leave squad
            </button>
          ) : null}
        </div>
      ) : (
        <SquadForm {...form} />
      )}

      <Section title="Preferences" />
      <div className="bd-list">
        <div className="bd-row" style={row}>
          <span>Dark mode</span>
          <button
            className="bd-switch"
            role="switch"
            aria-checked={dark}
            aria-label="Dark mode"
            onClick={() => setDark(!dark)}
          />
        </div>
      </div>

      {lists}

      <Section title="Help and rules" />
      <div className="bd-list">
        <button className="bd-row bd-link" onClick={onContact}>
          Contact us
        </button>
        <a
          className="bd-row bd-link"
          href="/rules.html"
          target="_blank"
          rel="noreferrer"
        >
          Community rules
        </a>
        <a
          className="bd-row bd-link"
          href="/privacy.html"
          target="_blank"
          rel="noreferrer"
        >
          Privacy policy
        </a>
      </div>

      <Section title="Account" />
      <div className="bd-list">
        <button className="bd-row bd-link" onClick={onSignOut}>
          Sign out
        </button>
        <button
          className="bd-row bd-link"
          style={{ color: "var(--red)" }}
          onClick={onDelete}
        >
          Delete account
        </button>
      </div>
      <p className="bd-foot">
        Deleting your account erases your profile and everything you've logged.
      </p>
    </>
  );
}
