// @ts-nocheck
// Notifications and the "add to Home Screen" guide.
import { useState, useEffect } from "react";
import { Sheet } from "./safety";

export const NOTIFY_CSS = `
.nt-steps{list-style:none;margin:16px 0 20px;padding:0;background:var(--card);border-radius:20px}
.nt-steps li{position:relative;display:flex;gap:14px;align-items:flex-start;padding:14px 16px}
.nt-steps li+li::before{content:"";position:absolute;top:0;right:0;left:62px;height:1px;background:var(--sep)}
.nt-bar{display:flex;align-items:center;gap:8px;margin:14px 0 0;color:var(--tx2)}
.nt-bar>span{flex:none;width:44px;height:44px;border-radius:50%;background:var(--raise);display:flex;align-items:center;justify-content:center}
.nt-bar>div{flex:1;min-width:0;height:44px;border-radius:22px;background:var(--raise);display:flex;align-items:center;justify-content:space-between;gap:6px;padding:0 6px;font-size:14px}
.nt-bar>div>em{flex:1;min-width:0;font-style:normal;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--tx)}
.nt-bar i{flex:none;width:34px;height:34px;display:flex;align-items:center;justify-content:center;font-style:normal}
.nt-bar .hit{color:var(--onBlue);background:var(--blue);border-radius:50%;box-shadow:0 0 0 4px var(--blueTint)}
.nt-cap{margin:10px 4px 0!important;font-size:14px!important}
.nt-ico{flex:none;width:32px;height:32px;border-radius:8px;background:var(--blueTint);color:var(--blueInk);display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:600}
.nt-steps b{font-weight:600}
.nt-steps small{display:block;font-size:14px;line-height:1.4;color:var(--tx2);margin-top:2px}
.nt-time{display:flex;align-items:center;justify-content:space-between;gap:12px;background:var(--card);border-radius:16px;padding:8px 8px 8px 16px;margin:0 0 16px}
.bd input.nt-t{width:auto;min-width:120px;min-height:44px;border:0;border-radius:10px;background:var(--raise);color:var(--tx);font:inherit;font-size:17px;padding:0 12px;text-align:center}
.bd input[type=time],.bd input[type=date]{color-scheme:dark}
.bd.light input[type=time],.bd.light input[type=date]{color-scheme:light}
`;

/* ---------- what this phone can do ---------- */
export function device() {
  const ua = navigator.userAgent;
  const ios =
    /iPhone|iPad|iPod/.test(ua) ||
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  return {
    ios,
    android: /Android/.test(ua),
    iosChrome: ios && /CriOS|EdgiOS|FxiOS/.test(ua),
    // Browsers inside other apps can't add to the Home Screen, and Google blocks sign-in there too.
    // The software version in this text is frozen, but Safari's own version is real. The buttons moved in 26 and again in 27.
    safari: ios ? Number((ua.match(/Version\/(\d+)/) || [])[1]) || 0 : 0,
    inApp:
      /Instagram|FBAN|FBAV|FB_IAB|Snapchat|TikTok|musical_ly|BytedanceWebview|LinkedInApp|Pinterest/.test(
        ua
      ),
    installed:
      navigator.standalone === true ||
      (!!window.matchMedia &&
        window.matchMedia("(display-mode: standalone)").matches),
    push:
      "serviceWorker" in navigator &&
      "PushManager" in window &&
      "Notification" in window,
  };
}
export const blockedHere = () =>
  "Notification" in window && Notification.permission === "denied";

// Android hands us its own install button; keep it until someone asks for it.
let installEvent = null;
if (typeof window !== "undefined")
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    installEvent = e;
  });

/* ---------- popups are asked rarely ---------- */
const KEY = "bd_asked";
const asked = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch (e) {
    return {};
  }
};
export const mayAsk = (what) => {
  const a = asked()[what];
  return !a || (a.n < 3 && Date.now() > a.next);
};
export function noteAsked(what) {
  const all = asked();
  const n = ((all[what] && all[what].n) || 0) + 1;
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({ ...all, [what]: { n, next: Date.now() + 7 * 86400000 } })
    );
  } catch (e) {}
}

/* ---------- turning it on ---------- */
const OFF = "bd_push_off";
const zone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  } catch (e) {
    return "";
  }
};
const bytes = (s) =>
  Uint8Array.from(
    atob(
      (s + "===".slice((s.length + 3) % 4))
        .replace(/-/g, "+")
        .replace(/_/g, "/")
    ),
    (c) => c.charCodeAt(0)
  );
let ready = null;
// Done before the tap, because iPhones only show the question if it comes straight from one.
export function prepare(supabase) {
  if (!ready)
    ready = Promise.all([
      navigator.serviceWorker
        .register("/sw.js")
        .then(() => navigator.serviceWorker.ready),
      supabase.rpc("push_public_key").then(({ data }) => {
        if (!data) throw new Error("no key");
        return data;
      }),
    ]).catch((e) => {
      ready = null;
      throw e;
    });
  return ready;
}
async function save(supabase, at, hello) {
  const [reg, key] = await prepare(supabase);
  let sub = await reg.pushManager.getSubscription();
  if (!sub)
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: bytes(key),
    });
  const j = sub.toJSON();
  const { data, error } = await supabase.rpc("push_subscribe", {
    _endpoint: j.endpoint,
    _p256dh: j.keys.p256dh,
    _auth: j.keys.auth,
    _tz: zone(),
    _at: at,
    _hello: !!hello,
  });
  if (error || !data) throw error || new Error("not saved");
  return data;
}
// "on" with the saved settings, or why not: "blocked", "dismissed", "failed".
export async function turnOn(supabase, at) {
  const answer = await Notification.requestPermission();
  if (answer !== "granted")
    return { why: answer === "denied" ? "blocked" : "dismissed" };
  try {
    const prefs = await save(supabase, at, true);
    try {
      localStorage.removeItem(OFF);
    } catch (e) {}
    return { prefs };
  } catch (e) {
    return { why: "failed" };
  }
}
// On every visit: keep this phone's address and time zone current. Never asks for anything.
export async function refresh(supabase) {
  if (!device().push || Notification.permission !== "granted") return null;
  try {
    if (localStorage.getItem(OFF)) return null;
    // Permission alone isn't a yes to reminders: they must have turned them on here before.
    const { data } = await supabase
      .from("notification_prefs")
      .select("user_id")
      .maybeSingle();
    if (!data) return null;
    return await save(supabase, null, false);
  } catch (e) {
    return null;
  }
}
export async function turnOff(supabase, remember) {
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    const sub = reg && (await reg.pushManager.getSubscription());
    if (remember) localStorage.setItem(OFF, "1");
    if (!sub) return;
    await supabase.rpc("push_unsubscribe", { _endpoint: sub.endpoint });
    await sub.unsubscribe();
  } catch (e) {}
}

/* ---------- the Home Screen guide ---------- */
const Line = ({ children }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);
const SHARE = (
  <Line>
    <path d="M12 15V4M8 7.500l4-4 4 4M7 11H5v9h14v-9h-2" />
  </Line>
);
const PLUS = (
  <Line>
    <rect x="4" y="4" width="16" height="16" rx="4" />
    <path d="M12 8.500v7M8.500 12h7" />
  </Line>
);
const CHECK = (
  <Line>
    <path d="M5 12.500l4.500 4.500L19 7" />
  </Line>
);
const DOTS = (
  <Line>
    <path d="M12 5.500v.01M12 12v.01M12 18.500v.01" />
  </Line>
);
const LINES = (
  <Line>
    <path d="M4 7h16M4 12h16M4 17h9" />
  </Line>
);
const DOTS3 = (
  <Line>
    <path d="M6 12v.01M12 12v.01M18 12v.01" />
  </Line>
);
const TABS_ = (
  <Line>
    <rect x="4" y="8" width="12" height="12" rx="3" />
    <path d="M8 5h9a3 3 0 013 3v9" />
  </Line>
);
const BACK = (
  <Line>
    <path d="M14.500 6l-6 6 6 6" />
  </Line>
);
const AGAIN = (
  <Line>
    <path d="M19 12a7 7 0 11-2.200-5M19 4v4h-4" />
  </Line>
);
const GEM = (
  <Line>
    <path d="M12 3l9 9-9 9-9-9z" />
  </Line>
);
const COMPASS = (
  <Line>
    <circle cx="12" cy="12" r="9" />
    <path d="M15.500 8.500l-2 5-5 2 2-5z" />
  </Line>
);

// A picture of the bar on their own screen, with the one thing to tap lit up.
function Bar({ kind }) {
  if (kind === "old")
    return (
      <div
        className="nt-bar"
        aria-hidden="true"
        style={{ justifyContent: "space-between", padding: "0 10px" }}
      >
        <i>{BACK}</i>
        <i style={{ transform: "scaleX(-1)" }}>{BACK}</i>
        <i className="hit">{SHARE}</i>
        <i>{LINES}</i>
        <i>{TABS_}</i>
      </div>
    );
  return (
    <div className="nt-bar" aria-hidden="true">
      {kind === "chrome" ? null : <span>{BACK}</span>}
      <div>
        {kind === "chrome" ? null : (
          <i className={kind === "lines" ? "hit" : ""}>{LINES}</i>
        )}
        <em>blackdiamondcrew.app</em>
        <i className={kind === "chrome" ? "hit" : ""}>
          {kind === "chrome" ? SHARE : AGAIN}
        </i>
      </div>
      {kind === "chrome" ? null : (
        <span className={kind === "dots" ? "hit" : ""}>
          {kind === "dots" ? DOTS3 : TABS_}
        </span>
      )}
    </div>
  );
}
function Steps({ items }) {
  return (
    <ol className="nt-steps">
      {items.map(([ico, main, more], i) => (
        <li key={i}>
          <span className="nt-ico">{ico}</span>
          <span style={{ minWidth: 0 }}>
            <b>{main}</b>
            {more ? <small>{more}</small> : null}
          </span>
        </li>
      ))}
    </ol>
  );
}
export function InstallSheet({ onClose, onInstalled }) {
  const d = device();
  const [button, setButton] = useState(!!installEvent);
  const [copied, setCopied] = useState("");
  const oneTap = async () => {
    const e = installEvent;
    installEvent = null;
    setButton(false);
    if (!e) return;
    e.prompt();
    const { outcome } = await e.userChoice;
    if (outcome === "accepted") onInstalled();
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied("Link copied.");
    } catch (e) {
      setCopied(window.location.origin);
    }
  };
  if (d.inApp)
    return (
      <Sheet label="Open in your browser" onClose={onClose} close="Not now">
        <h2>Open this in {d.ios ? "Safari" : "Chrome"} first</h2>
        <p>
          You're inside another app's browser. It can't add Black Diamond to
          your Home Screen, and Google won't let you sign in from it.
        </p>
        <Steps
          items={[
            [DOTS, "Tap the menu in the corner of this screen"],
            [
              COMPASS,
              d.ios
                ? "Tap Open in Safari or Open in browser"
                : "Tap Open in Chrome or Open in browser",
              "Not there? Copy the link below and paste it into " +
                (d.ios ? "Safari." : "Chrome."),
            ],
          ]}
        />
        <button className="bd-cta" style={{ marginBottom: 10 }} onClick={copy}>
          {copied || "Copy the link"}
        </button>
      </Sheet>
    );
  return (
    <Sheet
      label="Add to Home Screen"
      onClose={onClose}
      close={button ? "Not now" : "Got it"}
    >
      <h2>Add it to your Home Screen</h2>
      <p>
        {d.ios
          ? "It's the only way an iPhone can get your reminders."
          : "It opens full screen, like any other app."}
      </p>
      {d.ios ? (
        <>
          <Bar
            kind={
              d.iosChrome
                ? "chrome"
                : d.safari >= 27 || !d.safari
                ? "lines"
                : d.safari === 26
                ? "dots"
                : "old"
            }
          />
          <p className="nt-cap">
            This is just a picture. Find the same bar at the top or bottom of
            your screen, and tap the blue part there.
          </p>
          <Steps
            items={[
              ...(d.iosChrome
                ? [[SHARE, "Tap the Share button at the end of the address"]]
                : d.safari >= 27 || !d.safari
                ? [
                    [
                      LINES,
                      "Tap the small lines at the left end of the address",
                      "Can't find them? Press and hold the web address itself.",
                    ],
                    [SHARE, "Tap Share"],
                  ]
                : d.safari === 26
                ? [
                    [DOTS3, "Tap the three dots to the right of the address"],
                    [SHARE, "Tap Share"],
                  ]
                : [
                    [SHARE, "Tap the Share button at the bottom of the screen"],
                  ]),
              [
                PLUS,
                "Scroll down and tap Add to Home Screen",
                "Not there? Tap More, or Edit Actions at the very bottom.",
              ],
              [CHECK, "Leave Open as Web App on, then tap Add"],
              [
                GEM,
                "Open Black Diamond from your Home Screen",
                "Sign in once more there. Everything you've logged will be waiting.",
              ],
            ]}
          />
        </>
      ) : button ? (
        <button
          className="bd-cta"
          style={{ margin: "4px 0 10px" }}
          onClick={oneTap}
        >
          Add to Home Screen
        </button>
      ) : (
        <Steps
          items={[
            [DOTS, "Tap the menu button by the address"],
            [PLUS, "Tap Add to Home screen or Install app"],
            [CHECK, "Tap Install or Add"],
          ]}
        />
      )}
    </Sheet>
  );
}

/* ---------- asking for the daily reminder ---------- */
const helpBlocked = (d) =>
  d.ios
    ? "Notifications are off for Black Diamond. Open the Settings app, tap Notifications, then Black Diamond, and allow them."
    : "Your browser is blocking notifications for this site. Allow them in the site settings by the address bar, then try again.";
export function ReminderSheet({ supabase, at, onOn, onClose }) {
  const [time, setTime] = useState(at || "19:00");
  const [state, setState] = useState("ask");
  const [msg, setMsg] = useState("");
  useEffect(() => {
    prepare(supabase).catch(() => {});
  }, []);
  const go = async () => {
    setState("busy");
    setMsg("");
    const r = await turnOn(supabase, time);
    if (r.prefs) {
      onOn(r.prefs);
      return setState("done");
    }
    setState("ask");
    setMsg(
      r.why === "blocked"
        ? helpBlocked(device())
        : r.why === "dismissed"
        ? "Your phone asked, but nothing was chosen. Tap the button to try again."
        : "That didn't work. Check your connection and try again."
    );
  };
  if (state === "done")
    return (
      <Sheet label="Reminders are on" onClose={onClose} close="Done">
        <h2>You're set</h2>
        <p>
          We just sent you a test. If it doesn't show up within a minute, check
          that your phone isn't in Focus or Do Not Disturb.
        </p>
      </Sheet>
    );
  return (
    <Sheet label="Daily reminder" onClose={onClose} close="Not now">
      <h2>Want a daily reminder?</h2>
      <p>
        One a day, and only if you still have something to log. You'll also hear
        when a teammate nudges you or your plan changes.
      </p>
      <label className="nt-time">
        <span>Remind me at</span>
        <input
          className="nt-t"
          type="time"
          value={time}
          onChange={(e) => e.target.value && setTime(e.target.value)}
        />
      </label>
      {msg ? (
        <p role="alert" style={{ color: "var(--tx)" }}>
          {msg}
        </p>
      ) : null}
      <button
        className="bd-cta"
        style={{ marginBottom: 10 }}
        disabled={state === "busy"}
        onClick={go}
      >
        {state === "busy" ? "Turning on…" : "Turn on reminders"}
      </button>
    </Sheet>
  );
}

/* ---------- settings ---------- */
export function NotifySettings({ prefs, on, onAsk, onInstall, onSave, onOff }) {
  const d = device();
  const row = { minHeight: 52, justifyContent: "space-between" };
  const Switch = ({ k, label }) => (
    <div className="bd-row" style={row}>
      <span>{label}</span>
      <button
        className="bd-switch"
        role="switch"
        aria-checked={prefs[k]}
        aria-label={label}
        onClick={() => onSave({ ...prefs, [k]: !prefs[k] })}
      />
    </div>
  );
  const needsInstall = (d.ios || d.android) && !d.installed;
  return (
    <>
      <div className="bd-sec">
        <h2>Notifications</h2>
      </div>
      <div className="bd-list">
        {on && prefs ? (
          <>
            <Switch k="reminder" label="Daily reminder" />
            {prefs.reminder ? (
              <label
                className="bd-row"
                style={{ ...row, paddingTop: 4, paddingBottom: 4 }}
              >
                <span>Time</span>
                <input
                  className="nt-t"
                  type="time"
                  value={String(prefs.reminder_at).slice(0, 5)}
                  onChange={(e) =>
                    e.target.value &&
                    onSave({ ...prefs, reminder_at: e.target.value })
                  }
                />
              </label>
            ) : null}
            <Switch k="nudges" label="Nudges from teammates" />
            <Switch k="plan" label="Plan changes" />
            <button className="bd-row bd-link" onClick={onOff}>
              Turn off on this device
            </button>
          </>
        ) : d.push ? (
          <button className="bd-row bd-link" onClick={onAsk}>
            Turn on notifications
          </button>
        ) : needsInstall ? null : (
          <div className="bd-row" style={row}>
            <span style={{ color: "var(--tx2)" }}>
              This browser doesn't support notifications.
            </span>
          </div>
        )}
        {needsInstall ? (
          <button className="bd-row bd-link" onClick={onInstall}>
            Add to Home Screen
          </button>
        ) : null}
      </div>
      {!on ? (
        <p className="bd-foot">
          {d.ios && !d.installed
            ? "On iPhone, reminders work once Black Diamond is on your Home Screen."
            : blockedHere()
            ? helpBlocked(d)
            : "One reminder a day, only when something is still open."}
        </p>
      ) : null}
    </>
  );
}
