"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { digits, portalDictionaries, TOPICS, TOPIC_ICONS, type Profile, type Topic } from "@/lib/portal";
import { useSite } from "../SiteContext";
import { Icon } from "../icons";
import { motionOk } from "../media/parts";
import { Bad, Field, Password } from "./fields";
import { Frame } from "./Frame";
import { Join } from "./Join";

const CODE = 6;
const WAIT = 30; // seconds before a new code can be asked for
const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());
/** The three rules a new password meets, in the order they are listed. */
const RULES: ((s: string) => boolean)[] = [(s) => s.length >= 8, (s) => /[\d\p{P}\p{S}]/u.test(s), (s) => /[a-z]/.test(s) && /[A-Z]/.test(s)];
const strong = (s: string) => RULES.every((r) => r(s));

/** Google's own button: its mark in its own four colours, as its guidelines ask. */
function Google({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className="ppb" onClick={onClick}>
      <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
        <path fill="var(--ink)" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
        <path fill="var(--ink)" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
        <path fill="var(--ink)" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
        <path fill="var(--ink)" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
      </svg>
      {label}
    </button>
  );
}

/** What the form shows: log in, create an account, the code, a forgotten password, help. */
type Mode = "in" | "up" | "code" | "forgot" | "help";
type Wrong = "name" | "email" | "pass" | "again" | "agree" | "code";
/** Who is coming in: a new patient with their answers, or the email of one who has an account. */
export type Entry = { profile: Profile } | { who: string };

/**
 * The way into the portal, laid out as the client's reference: a title, the
 * boxed answers, "remember me" beside "forgot password", the button, Google
 * under it, and the way to the other form last; the hospital's picture is
 * beside it (Frame). A new account confirms its email with a code, then answers
 * the hospital's questions once (Join). The code is a single field drawn as six
 * places, so it can be pasted, filled in by the phone, and read out as one.
 * Not connected yet: nothing is sent or checked, Google and "remember me" do
 * nothing beyond this preview, and the password is never kept.
 */
export function Login({ onIn }: { onIn: (e: Entry) => void }) {
  const { locale, t: site, ready, scrollTo } = useSite();
  const p = portalDictionaries[locale];
  const t = p.login;
  const h = p.support;
  const [mode, setMode] = useState<Mode>("in");
  /** Where help was opened from. */
  const [from, setFrom] = useState<Mode>("in");
  const [join, setJoin] = useState(false);
  const [topic, setTopic] = useState<Topic>("first");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [again, setAgain] = useState("");
  const [agree, setAgree] = useState(false);
  const [keep, setKeep] = useState(false);
  const [code, setCode] = useState("");
  const [bad, setBad] = useState<Wrong[]>([]);
  const [left, setLeft] = useState(WAIT);
  const [said, setSaid] = useState("");
  const root = useRef<HTMLElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const pane = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  useGSAP(
    () => {
      if (!ready || !motionOk()) return;
      gsap.from(".lgn__app", { opacity: 0, y: 24, duration: 0.9, ease: "expo.out", clearProps: "opacity,transform" });
    },
    { scope: root, dependencies: [ready] },
  );

  // A new step takes the focus: its first field, or its title where there is something to read first.
  useEffect(() => {
    if (!moved.current) return;
    if (mode === "help") title.current?.focus({ preventScroll: true });
    else field.current?.focus({ preventScroll: true });
    if (motionOk()) gsap.fromTo(pane.current, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, ease: "expo.out", clearProps: "opacity,transform" });
  }, [mode]);

  useEffect(() => {
    if (mode !== "code" || left <= 0) return;
    const id = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(id);
  }, [mode, left]);

  /** Every change of what the form shows starts clean. */
  const turn = (to: Mode, also?: () => void) => {
    moved.current = true;
    setBad([]);
    setSaid("");
    setMode(to);
    also?.();
  };
  const fix = (k: Wrong) => setBad((b) => b.filter((x) => x !== k));
  const send = () =>
    turn("code", () => {
      setCode("");
      setLeft(WAIT);
    });
  const swap = (to: "in" | "up") =>
    turn(to, () => {
      setPass("");
      setAgain("");
    });

  /** A new patient, on to the hospital's questions. */
  const start = () => {
    setPass("");
    setAgain("");
    setJoin(true);
    scrollTo(0, { immediate: true });
  };
  /** Google knows the email already, so there is no code; a new patient still has to agree first. */
  const google = () => {
    if (mode === "in") return onIn({ who: "google" });
    if (agree) {
      setEmail("");
      return start();
    }
    setBad(["agree"]);
    document.getElementById("lg-agree")?.focus();
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const w: Wrong[] = [];
    if (mode === "up" && name.trim().length < 3) w.push("name");
    if ((mode === "in" || mode === "up" || mode === "forgot") && !isEmail(email)) w.push("email");
    if (mode === "in" && !pass) w.push("pass");
    if (mode === "up" && !strong(pass)) w.push("pass");
    if (mode === "up" && (!again || again !== pass)) w.push("again");
    if (mode === "up" && !agree) w.push("agree");
    if (mode === "code" && code.length < CODE) w.push("code");
    setBad(w);
    if (w.length) return document.getElementById(`lg-${w[0]}`)?.focus();
    if (mode === "in") return onIn({ who: email });
    if (mode === "up") return send();
    if (mode === "forgot") return setSaid(t.resetDone);
    start();
  };

  const mail = (
    <Field
      id="lg-email"
      ref={mode === "up" ? undefined : field}
      name="email"
      type="email"
      inputMode="email"
      autoComplete={mode === "in" ? "username" : "email"}
      autoCapitalize="none"
      spellCheck={false}
      dir="ltr"
      label={t.email}
      icon="mail"
      value={email}
      ok={isEmail(email)}
      bad={bad.includes("email") && t.badEmail}
      onChange={(v) => {
        setEmail(v);
        fix("email");
      }}
    />
  );

  const panes: Record<Exclude<Mode, "help">, ReactNode> = {
    in: (
      <>
        {mail}
        <Password
          key="in"
          id="lg-pass"
          name="password"
          autoComplete="current-password"
          label={t.pass}
          icon="lock"
          show={t.show}
          hide={t.hide}
          value={pass}
          bad={bad.includes("pass") && t.badPass}
          onChange={(v) => {
            setPass(v);
            fix("pass");
          }}
        />
        <div className="lgn__row">
          <label className="fld__check">
            <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} />
            <span aria-hidden>
              <Icon name="check" size={14} stroke={2.5} />
            </span>
            {t.keep}
          </label>
          <button type="button" className="ppc__all" onClick={() => turn("forgot")}>
            {t.forgot}
          </button>
        </div>
        <div className="lgn__acts">
          <button type="submit" className="ppb ppb--acc">
            {t.enter}
          </button>
          <Google label={t.googleIn} onClick={google} />
        </div>
      </>
    ),
    up: (
      <>
        <Field
          id="lg-name"
          ref={field}
          name="name"
          autoComplete="name"
          label={p.join.name}
          icon="user"
          value={name}
          ok={name.trim().length >= 3}
          bad={bad.includes("name") && p.join.bad.name}
          onChange={(v) => {
            setName(v);
            fix("name");
          }}
        />
        {mail}
        <div>
          <Password
            key="up"
            id="lg-pass"
            name="new-password"
            autoComplete="new-password"
            aria-describedby="lg-rules lg-pass-bad"
            label={t.pass}
            icon="lock"
            show={t.show}
            hide={t.hide}
            value={pass}
            bad={bad.includes("pass") && t.badNew}
            onChange={(v) => {
              setPass(v);
              fix("pass");
            }}
          />
          <ul className="lgn__rules" id="lg-rules">
            {t.rules.map((r, i) => (
              <li key={r} data-met={RULES[i](pass)}>
                <Icon name="check" size={13} stroke={2.5} />
                {r}
                {RULES[i](pass) && <span className="sr-only"> ({t.met})</span>}
              </li>
            ))}
          </ul>
        </div>
        <Password
          id="lg-again"
          name="again"
          autoComplete="new-password"
          label={t.again}
          icon="lock"
          show={t.show}
          hide={t.hide}
          value={again}
          ok={!!again && again === pass && strong(pass)}
          bad={bad.includes("again") && t.badAgain}
          onChange={(v) => {
            setAgain(v);
            fix("again");
          }}
        />
        <div className="fld">
          <label className="fld__check">
            <input
              id="lg-agree"
              type="checkbox"
              checked={agree}
              aria-invalid={bad.includes("agree") || undefined}
              aria-describedby="lg-agree-bad"
              onChange={(e) => {
                setAgree(e.target.checked);
                fix("agree");
              }}
            />
            <span aria-hidden>
              <Icon name="check" size={14} stroke={2.5} />
            </span>
            {t.agree}
          </label>
          <Bad id="lg-agree-bad">{bad.includes("agree") && t.badAgree}</Bad>
        </div>
        <div className="lgn__acts">
          <button type="submit" className="ppb ppb--acc">
            {t.make}
          </button>
          <Google label={t.googleUp} onClick={google} />
        </div>
      </>
    ),
    code: (
      <>
        <div className="fld">
          <div className="otp" dir="ltr" data-bad={bad.includes("code") || undefined}>
            <input
              id="lg-code"
              ref={field}
              name="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              aria-label={t.code}
              value={code}
              required
              aria-invalid={bad.includes("code") || undefined}
              aria-describedby="lg-lead lg-demo lg-code-bad"
              onChange={(e) => {
                setCode(digits(e.target.value).slice(0, CODE));
                fix("code");
              }}
              onSelect={(e) => {
                // The caret stays after the last digit: the places have no other room for it.
                const el = e.currentTarget;
                if (el.selectionStart === el.selectionEnd && el.selectionEnd !== el.value.length) el.setSelectionRange(el.value.length, el.value.length);
              }}
            />
            <span className="otp__row" aria-hidden>
              {Array.from({ length: CODE }, (_, i) => (
                <span key={i} className="otp__cell" data-on={i < code.length} data-next={i === Math.min(code.length, CODE - 1)}>
                  {code[i] && <span key={code[i]}>{code[i]}</span>}
                </span>
              ))}
            </span>
          </div>
          <span className="fld__hint" id="lg-demo">
            {t.demo}
          </span>
          <Bad id="lg-code-bad">{bad.includes("code") && t.badCode}</Bad>
        </div>
        <div className="lgn__acts">
          <button type="submit" className="ppb ppb--acc">
            {t.confirm}
          </button>
          {left > 0 ? (
            <span className="lgn__wait">
              {t.wait} <bdi dir="ltr">0:{String(left).padStart(2, "0")}</bdi>
            </span>
          ) : (
            <button
              type="button"
              className="ppb"
              onClick={() => {
                setCode("");
                setLeft(WAIT);
                setSaid(t.resent);
                field.current?.focus();
              }}
            >
              {t.resend}
            </button>
          )}
        </div>
        <p className="lgn__safe">
          <Icon name="lock" size={16} />
          {t.safe}
        </p>
      </>
    ),
    forgot: (
      <>
        {mail}
        {said && <p className="lgn__said">{said}</p>}
        <div className="lgn__acts">
          <button type="submit" className="ppb ppb--acc">
            {t.resetGo}
          </button>
        </div>
      </>
    ),
  };

  const support = (
    <div className="lgn__help">
      <div className="lgn__topics" role="group" aria-labelledby="lg-title">
        {TOPICS.map((k) => (
          <button key={k} type="button" className="ppb" aria-pressed={topic === k} onClick={() => setTopic(k)}>
            {h.topics[k]}
          </button>
        ))}
      </div>
      <ol className="lgn__way" aria-live="polite">
        {h.steps[topic].map((s, i) => (
          <li key={s}>
            <Icon name={TOPIC_ICONS[topic][i]} size={20} />
            {s}
          </li>
        ))}
      </ol>
      <a className="ppb ppb--acc" href={`tel:${site.contact.phoneHref}`}>
        <Icon name="phone" size={16} />
        {h.call}
      </a>
    </div>
  );

  const heads: Record<Mode, [string, ReactNode]> = {
    in: [t.welcome, t.leadIn],
    up: [t.make, t.leadUp],
    code: [
      t.code,
      <>
        {t.sentEmail} <bdi dir="ltr">{email.trim()}</bdi>
      </>,
    ],
    forgot: [t.reset, t.leadReset],
    help: [t.help, h.pick],
  };
  const backTo: Partial<Record<Mode, Mode>> = { up: "in", code: "up", forgot: "in", help: from };
  const up = backTo[mode];

  return (
    <section className="pp lgn" id="login" ref={root}>
      {join ? (
        <Join email={email.trim()} name={name.trim()} onDone={(profile) => onIn({ profile })} />
      ) : (
        <Frame back={up ? () => turn(up) : undefined}>
          <div className="lgn__body" ref={pane}>
            <h1 ref={title} tabIndex={-1} id="lg-title">
              {heads[mode][0]}
            </h1>
            <p className="lgn__lead" id="lg-lead">
              {heads[mode][1]}
            </p>
            {mode === "help" ? (
              support
            ) : (
              <form className="lgn__form" data-mode={mode} onSubmit={submit} noValidate aria-labelledby="lg-title">
                {panes[mode]}
              </form>
            )}
            {(mode === "in" || mode === "up") && (
              <p className="lgn__alt">
                {mode === "in" ? t.none : t.have}
                <button type="button" onClick={() => swap(mode === "in" ? "up" : "in")}>
                  {mode === "in" ? t.make : t.form}
                </button>
              </p>
            )}
            {mode !== "help" && (
              <button
                type="button"
                className="ppc__all lgn__ask"
                onClick={() => {
                  setFrom(mode);
                  turn("help", () => setTopic(mode === "code" ? "code" : "first"));
                }}
              >
                {t.help}
              </button>
            )}
            <span className="sr-only" role="status">
              {said}
            </span>
          </div>
        </Frame>
      )}
    </section>
  );
}
