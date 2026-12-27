import { useState, useEffect, useRef } from "react";
import {
  Eye,
  EyeOff,
  ArrowUpRight,
  MailCheck,
  LockKeyhole,
} from "lucide-react";
import { actions, safePath, authPages } from "./contract";
import { broadcast, Issue, send } from "./client";
import { messages, problem, type Word } from "./messages";
type Mode = "login" | "register" | "verify" | "forgot" | "reset" | "resend";
const titles = {
  login: "login",
  register: "register",
  verify: "verify",
  forgot: "forgotTitle",
  reset: "reset",
  resend: "resend",
} as const;
export function Access({ en, path }: { en: boolean; path: string }) {
  const t = messages(en);
  const base = en ? "/en" : "/ar";
  const mode: Mode = (
    ["login", "register", "verify", "forgot", "reset"] as const
  )[authPages.indexOf(path)];
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<Word>();
  const [done, setDone] = useState<Word>();
  const [blocked, setBlocked] = useState(0);
  const [suffix, setSuffix] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const gate = useRef(false);
  const needPassword = ["register", "login", "reset"].includes(mode);
  const needCode = mode === "verify" || mode === "reset";
  const help = needCode
    ? t.codeHelp
    : mode === "register"
      ? t.passwordHelp
      : mode === "forgot"
        ? t.sent
        : t.loginIntro;
  useEffect(() => {
    if (needCode && location.hash) {
      const fragment = new URLSearchParams(location.hash.slice(1));
      history.replaceState(
        history.state,
        "",
        location.pathname + location.search,
      );
      const token = fragment.get(mode);
      const input = form.current?.elements.namedItem("token");
      if (
        input instanceof HTMLInputElement &&
        token &&
        /^[\w-]{43}$/.test(token)
      )
        input.value = token;
    }
    const query = new URLSearchParams(location.search);
    const next = safePath(query.get("next"), base.slice(1));
    const params = new URLSearchParams({ next });
    if (["save", "add"].includes(query.get("intent") || ""))
      params.set("intent", query.get("intent")!);
    if (/^\d{1,9}$/.test(query.get("quantity") || ""))
      params.set("quantity", query.get("quantity")!);
    setSuffix("?" + params);
    if (query.has("expired")) setWarn("expired");
  }, [base, mode, needCode]);
  useEffect(() => {
    if (!blocked) return;
    const timer = setTimeout(() => setBlocked(blocked - 1), 1000);
    return () => clearTimeout(timer);
  }, [blocked]);
  async function submit(op: Mode, source = form.current) {
    if (busy || gate.current || blocked || !source) return;
    setWarn(undefined);
    setDone(undefined);
    const values = Object.fromEntries(new FormData(source));
    if (!actions[op].safeParse(values).success) {
      setWarn("invalid");
      return;
    }
    gate.current = true;
    setBusy(true);
    try {
      await send(op, values);
      if (op === "reset") broadcast();
      if (op === "login") {
        const params = new URLSearchParams(suffix || location.search);
        const next = safePath(params.get("next"), base.slice(1));
        const handoff = new URLSearchParams();
        if (["add", "save"].includes(params.get("intent") || ""))
          handoff.set("intent", params.get("intent")!);
        if (/^\d{1,9}$/.test(params.get("quantity") || ""))
          handoff.set("quantity", params.get("quantity")!);
        broadcast();
        location.replace(next + (handoff.size ? "?" + handoff : ""));
        return;
      }
      source.reset();
      setVisible(false);
      setDone(
        op === "verify" ? "verified" : op === "reset" ? "changed" : "sent",
      );
    } catch (e) {
      const status = e instanceof Issue ? e.status : 503;
      setWarn(status === 401 ? "badLogin" : problem(status));
      if (status === 429)
        setBlocked(e instanceof Issue && e.retry ? e.retry : 30);
    } finally {
      gate.current = false;
      setBusy(false);
    }
  }
  return (
    <main className="wrap nc loginLayout">
      <section className="accessArt" data-step={mode}>
        <img
          src={
            mode === "register"
              ? "/workdesk.webp"
              : mode === "login"
                ? "/audio-cut.webp"
                : "/collection-0.webp"
          }
          className="accessObject"
          alt=""
        />
        <div className="accessVoice">
          <h2>{t.welcome}</h2>
          <p>{t.loginIntro}</p>
          <small>{t.lab}</small>
        </div>
      </section>
      <section className="accessForm">
        <div className="stamp">
          {needCode ? <MailCheck /> : <LockKeyhole />}
          {t.customer}
        </div>
        <h1>{t[titles[mode]]}</h1>
        <p id="hint">{help}</p>
        <form
          method="post"
          autoComplete="on"
          ref={form}
          onSubmit={(e) => {
            e.preventDefault();
            void submit(mode);
          }}
          aria-describedby="hint"
          aria-busy={busy}
        >
          {mode === "register" && (
            <Field label={t.username} name="username" maxLength={100} />
          )}
          {!needCode && (
            <Field
              name="email"
              type="email"
              label={t.email}
              maxLength={254}
              autoComplete="email"
            />
          )}
          {needCode && (
            <Field
              name="token"
              label={t.token}
              type="password"
              spellCheck={false}
              autoComplete="one-time-code"
              minLength={43}
              maxLength={43}
              dir="ltr"
            />
          )}
          {needPassword && (
            <label>
              {t.password}
              <div className="secret">
                <input
                  name="password"
                  dir="ltr"
                  required
                  type={visible ? "text" : "password"}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  minLength={mode === "login" ? 1 : 12}
                  maxLength={72}
                />
                <button
                  type="button"
                  aria-pressed={visible}
                  aria-label={visible ? t.hide : t.show}
                  onClick={() => setVisible(!visible)}
                >
                  {visible ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
              {mode === "reset" && <small>{t.passwordHelp}</small>}
            </label>
          )}
          {warn && (
            <p role="alert">
              {t[warn]} {blocked || ""}
            </p>
          )}
          {done && <p role="status">{t[done]}</p>}
          <button className="action" disabled={busy || !!blocked}>
            {busy ? t.waiting : mode === "forgot" ? t.request : t[titles[mode]]}
            <ArrowUpRight size={19} />
          </button>
        </form>
        {mode === "verify" && (
          <form
            method="post"
            onSubmit={(event) => {
              event.preventDefault();
              void submit("resend", event.currentTarget);
            }}
          >
            <label>
              {t.email}
              <input required name="email" type="email" autoComplete="email" />
            </label>
            <button disabled={busy || !!blocked}>{t.resend}</button>
          </form>
        )}
        <div className="bar">
          {mode !== "login" && <a href={base + "/login" + suffix}>{t.login}</a>}
          {mode === "login" && (
            <a href={base + "/register" + suffix}>{t.register}</a>
          )}
          {(mode === "login" || mode === "register") && (
            <a href={base + "/verify-email" + suffix}>{t.verify}</a>
          )}
          {mode === "login" && (
            <a href={base + "/forgot-password" + suffix}>{t.forgot}</a>
          )}
          {mode === "forgot" && (
            <a href={base + "/reset-password" + suffix}>{t.reset}</a>
          )}
        </div>
      </section>
    </main>
  );
}
export function Field({
  label,
  optional,
  ...props
}: React.ComponentProps<"input"> & { label: string; optional?: boolean }) {
  return (
    <label>
      {label}
      <input required={!optional} {...props} />
    </label>
  );
}
