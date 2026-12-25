// @ts-nocheck
// Report, block, remove and contact. The rules behind these live in the database.
import { useState, useEffect } from "react";

export const CONTACT_EMAIL = "blackdiamondcrew.app@gmail.com";

export const SAFETY_CSS = `
.sh p a{color:var(--blueInk)}
.sh-scrim{position:absolute;inset:0;z-index:97;background:rgba(0,0,0,.5);animation:bdFade .2s ease}
.sh{position:absolute;left:0;right:0;bottom:0;z-index:98;max-height:88%;overflow-y:auto;overscroll-behavior:contain;background:var(--bg);border-radius:24px 24px 0 0;padding:20px 20px calc(env(safe-area-inset-bottom) + 24px);box-shadow:0 -1px 0 var(--sep);animation:slideUp .36s cubic-bezier(.32,.72,0,1)}
.sh h2{margin:0 4px 4px;font-size:22px;line-height:1.25;letter-spacing:-.01em}
.sh p{margin:0 4px 16px;font-size:15px;line-height:1.45;color:var(--tx2);overflow-wrap:anywhere}
.sh .bd-list{margin-bottom:12px}
.sh .bd-row{min-height:52px}
.bd .sh .red{color:var(--red)}
.bd .bd-bub.tap{border:0;text-align:left;color:var(--tx);font-family:inherit}
.bd .mine .bd-bub.tap{color:var(--onBlue)}
.bd .bd-sys{display:block;width:100%;border:0;background:none;text-align:center;font-size:13px;line-height:1.4;color:var(--tx2);padding:8px 16px;margin:4px 0;min-height:36px}
.bd-foot a,.si-legal a{color:inherit;text-decoration:underline;text-underline-offset:2px}
.bd-row.bd-link{text-decoration:none;box-sizing:border-box}
`;

const REASONS = [
  "Bullying or harassment",
  "Hate or slurs",
  "Sexual content",
  "Threats or self-harm",
  "Spam",
  "Something else",
];

export function Sheet({ label, onClose, children, close = "Close" }) {
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, []);
  return (
    <>
      <div className="sh-scrim" onClick={onClose} />
      <div className="sh" role="dialog" aria-modal="true" aria-label={label}>
        {children}
        <button
          className="bd-cta"
          onClick={onClose}
          style={{ background: "var(--card)", "--btnTx": "var(--tx)" }}
        >
          {close}
        </button>
      </div>
    </>
  );
}

// target: { id, name, mine, message? }. Each handler returns "" or an error to show.
export function PersonSheet({
  target,
  isCaptain,
  onReport,
  onBlock,
  onDelete,
  onRemove,
  onNudge,
  onClose,
}) {
  const [step, setStep] = useState("menu");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [risk, setRisk] = useState(false);
  const { name, mine, message } = target;
  const run = async (fn, then) => {
    if (busy) return;
    setBusy(true);
    setErr("");
    const e = await fn();
    setBusy(false);
    if (e) setErr(e);
    else if (then) setStep(then);
    else onClose();
  };
  const alert = err ? (
    <p role="alert" style={{ color: "var(--tx)" }}>
      {err}
    </p>
  ) : null;

  if (step === "why")
    return (
      <Sheet label="Report" onClose={onClose}>
        <h2>What's wrong?</h2>
        <p>{name} won't be told who reported them.</p>
        <div className="bd-list">
          {REASONS.map((r) => (
            <button
              className="bd-row"
              key={r}
              disabled={busy}
              onClick={() => {
                setRisk(r === "Threats or self-harm");
                run(() => onReport(target, r), "sent");
              }}
            >
              {r}
            </button>
          ))}
        </div>
        {alert}
      </Sheet>
    );
  if (step === "sent")
    return (
      <Sheet label="Report sent" onClose={onClose}>
        <h2>Report sent</h2>
        <p>
          We'll look at it as soon as we can.{" "}
          {risk
            ? "If anyone could be in danger, tell someone you trust and call your local emergency number now."
            : "You can also block " +
              name +
              " so you stop seeing their messages."}
        </p>
        <div className="bd-list">
          <button
            className="bd-row bd-link red"
            disabled={busy}
            onClick={() => run(() => onBlock(target))}
          >
            Block {name}
          </button>
        </div>
        {alert}
      </Sheet>
    );
  if (step === "remove")
    return (
      <Sheet label="Remove member" onClose={onClose}>
        <h2>Remove {name}?</h2>
        <p>
          They lose access to the squad right away and can't rejoin with the
          code. You can let them back in from Settings.
        </p>
        <div className="bd-list">
          <button
            className="bd-row bd-link red"
            disabled={busy}
            onClick={() => run(() => onRemove(target))}
          >
            Remove {name}
          </button>
        </div>
        {alert}
      </Sheet>
    );
  return (
    <Sheet label={message ? "Message options" : name} onClose={onClose}>
      <h2>
        {message ? (mine ? "Your message" : "Message from " + name) : name}
      </h2>
      {message ? <p>{message.body}</p> : <p style={{ margin: "0 0 8px" }} />}
      <div className="bd-list">
        {!mine ? (
          <button
            className="bd-row bd-link"
            disabled={busy}
            onClick={() => run(() => onNudge(target))}
          >
            Nudge {name}
          </button>
        ) : null}
        {!mine ? (
          <button className="bd-row bd-link" onClick={() => setStep("why")}>
            Report {message ? "message" : name}
          </button>
        ) : null}
        {!mine ? (
          <button
            className="bd-row bd-link"
            disabled={busy}
            onClick={() => run(() => onBlock(target))}
          >
            Block {name}
          </button>
        ) : null}
        {message && (mine || isCaptain) ? (
          <button
            className="bd-row bd-link red"
            disabled={busy}
            onClick={() => run(() => onDelete(target))}
          >
            Delete message
          </button>
        ) : null}
        {!mine && isCaptain ? (
          <button
            className="bd-row bd-link red"
            onClick={() => setStep("remove")}
          >
            Remove from squad
          </button>
        ) : null}
      </div>
      {alert}
    </Sheet>
  );
}

export function ContactSheet({ onSend, onClose }) {
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const send = async () => {
    setBusy(true);
    const e = await onSend(text.trim());
    setBusy(false);
    if (e) setErr(e);
    else setSent(true);
  };
  return (
    <Sheet label="Contact us" onClose={onClose}>
      <h2>{sent ? "Message sent" : "Contact us"}</h2>
      <p>
        {sent
          ? "Thanks. If you need an answer, we'll reply to the email on your account."
          : "A problem, a safety concern, or a privacy question. We'll reply to the email on your account."}{" "}
        {sent ? null : (
          <>
            Or email <a href={"mailto:" + CONTACT_EMAIL}>{CONTACT_EMAIL}</a>.
          </>
        )}
      </p>
      {sent ? null : (
        <>
          <textarea
            className="bd-field"
            aria-label="Your message"
            maxLength={2000}
            value={text}
            onChange={(e) => setText(e.target.value)}
            style={{
              display: "block",
              minHeight: 120,
              padding: "14px 16px",
              background: "var(--card)",
              resize: "none",
              marginBottom: 12,
            }}
          />
          {err ? (
            <p role="alert" style={{ color: "var(--tx)" }}>
              {err}
            </p>
          ) : null}
          <button
            className="bd-cta"
            disabled={busy || !text.trim()}
            onClick={send}
            style={{ marginBottom: 10 }}
          >
            {busy ? "Sending…" : "Send"}
          </button>
        </>
      )}
    </Sheet>
  );
}

export function PeopleList({ title, rows, action, onAction }) {
  if (!rows.length) return null;
  return (
    <>
      <div className="bd-sec">
        <h2>{title}</h2>
      </div>
      <div className="bd-list">
        {rows.map((r) => (
          <div
            className="bd-row"
            key={r.id}
            style={{ minHeight: 52, justifyContent: "space-between" }}
          >
            <span>{r.name || "Member"}</span>
            <button
              className="bd-link"
              style={{
                border: 0,
                background: "none",
                minHeight: 44,
                padding: "0 4px",
              }}
              aria-label={action + " " + (r.name || "member")}
              onClick={() => onAction(r)}
            >
              {action}
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
