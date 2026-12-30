"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { gsap } from "@/lib/gsap";
import { BLOODS, digits, EMPTY, JOIN, portalDictionaries, type Cond, type JoinStep, type Profile } from "@/lib/portal";
import { useSite } from "../SiteContext";
import { Icon, type IconName } from "../icons";
import { motionOk } from "../media/parts";
import { Birthday, Choice, Field, Pick } from "./fields";
import { Frame } from "./Frame";

type Key = Exclude<keyof Profile, "email" | "file" | "meds">;
/** The icon each line starts with. */
const LINE: Partial<Record<keyof Profile, IconName>> = {
  name: "user",
  birth: "calendar",
  idNo: "id-card",
  file: "file-text",
  phone: "phone",
  city: "map-pin",
  ecName: "user",
  ecPhone: "phone",
  allergies: "alert",
  condText: "heart-pulse",
  meds: "pill",
  insurer: "card",
  policy: "id-card",
};
const long = (s: string, n: number) => s.trim().length >= n;
const mobile = (s: string) => digits(s).length >= 7;
/** Today as the date field writes it, so nobody is born tomorrow. */
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Beirut" }).format(new Date());

/** What each step still needs, in the order it is asked. */
const missing = (p: Profile): Record<JoinStep, Key[]> => {
  const need = (list: [Key, boolean][]) => list.filter(([, ok]) => !ok).map(([k]) => k);
  return {
    you: need([
      ["name", long(p.name, 3)],
      ["birth", p.birth >= "1900-01-01" && p.birth <= today()],
      ["gender", !!p.gender],
      ["idNo", long(p.idNo, 4)],
    ]),
    contact: need([
      ["phone", mobile(p.phone)],
      ["city", long(p.city, 2)],
      ["ecName", long(p.ecName, 2)],
      ["ecRel", !!p.ecRel],
      ["ecPhone", mobile(p.ecPhone)],
    ]),
    health: need([
      ["blood", !!p.blood],
      ["allergy", !!p.allergy],
      ["allergies", p.allergy !== "yes" || long(p.allergies, 2)],
      ["conditions", p.conditions.length > 0],
      ["condText", !p.conditions.includes("other") || long(p.condText, 2)],
    ]),
    cover: need([
      ["payer", !!p.payer],
      ["insurer", p.payer !== "private" || long(p.insurer, 2)],
      ["policy", !p.payer || p.payer === "self" || long(p.policy, 3)],
    ]),
    check: [],
  };
};

/**
 * The first time only: what the hospital needs to know about every patient, in
 * four short steps and a last look. One subject a step, answers to pick rather
 * than type where there are few, and "none" said out loud: for allergies and
 * illnesses an empty box is not an answer. PLACEHOLDER: nothing is sent.
 */
export function Join({ email, name, onDone }: { email: string; name: string; onDone: (p: Profile) => void }) {
  const { locale, scrollTo } = useSite();
  const t = portalDictionaries[locale].join;
  const [p, setP] = useState<Profile>({ ...EMPTY, email, name });
  const [at, setAt] = useState(0);
  const [tried, setTried] = useState(false);
  /** Reached from the last look: Next goes straight back to it. */
  const [fixing, setFixing] = useState(false);
  const head = useRef<HTMLHeadingElement>(null);
  const pane = useRef<HTMLDivElement>(null);
  const step = JOIN[at];
  const need = missing(p)[step];

  useEffect(() => {
    head.current?.focus({ preventScroll: true });
    if (motionOk()) gsap.fromTo(pane.current, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, ease: "expo.out", clearProps: "opacity,transform" });
  }, [at]);

  const put =
    <K extends keyof Profile>(k: K) =>
    (v: string) =>
      setP((o) => ({ ...o, [k]: v }));
  const bad = (k: Key) => tried && need.includes(k) && t.bad[k];
  const go = (n: number) => {
    setTried(false);
    setAt(n);
    scrollTo(0, { immediate: true });
  };
  /** "None" stands alone; any other answer takes it back. */
  const cond = (v: string) => {
    const c = v as Cond;
    setP((o) => ({
      ...o,
      conditions: o.conditions.includes(c) ? o.conditions.filter((x) => x !== c) : c === "none" ? ["none"] : [...o.conditions.filter((x) => x !== "none"), c],
    }));
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (need.length) {
      setTried(true);
      document.getElementById(`jn-${need[0]}`)?.focus();
      return;
    }
    if (step === "check") return onDone(p);
    go(fixing ? JOIN.length - 1 : at + 1);
    setFixing(false);
  };

  const text = (k: Exclude<Key, "gender" | "conditions"> | "file" | "meds", more: object = {}) => (
    <Field
      id={`jn-${k}`}
      name={k}
      label={t[k]}
      icon={LINE[k] ?? "clipboard"}
      value={p[k]}
      ok={k === "file" || k === "meds" ? !!p[k].trim() : !need.includes(k)}
      bad={k !== "file" && k !== "meds" && bad(k)}
      autoComplete="off"
      onChange={put(k)}
      {...more}
    />
  );
  const list = <K extends string>(o: Record<K, string>) => Object.entries(o) as [string, string][];
  const extra = <span className="fld__hint">{t.optional}</span>;

  const day = (v: string) =>
    new Intl.DateTimeFormat(locale === "ar" ? "ar-LB-u-nu-latn" : "en-GB", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }).format(new Date(v));
  const conds = () => p.conditions.map((c) => (c === "other" ? p.condText : t.conds[c])).join(locale === "ar" ? "، " : ", ");
  const said: Record<Exclude<JoinStep, "check">, [string, string][]> | null =
    step !== "check"
      ? null
      : {
          you: [
            [t.name, p.name],
            [t.birth, day(p.birth)],
            [t.gender, p.gender && t.genders[p.gender]],
            [t.idNo, p.idNo],
            [t.file, p.file],
          ],
          contact: [
            [t.phone, p.phone],
            [t.city, p.city],
            [t.ec, `${p.ecName} (${p.ecRel && t.rels[p.ecRel]})`],
            [t.ecPhone, p.ecPhone],
          ],
          health: [
            [t.blood, p.blood === "?" ? t.unknown : p.blood],
            [t.allergy, p.allergy === "yes" ? p.allergies : t.no],
            [t.conditions, conds()],
            [t.meds, p.meds],
          ],
          cover: [
            [t.payer, p.payer && t.payers[p.payer]],
            [t.insurer, p.payer === "private" ? p.insurer : ""],
            [t.policy, p.payer === "self" ? "" : p.policy],
          ],
        };

  return (
    <Frame
      wide
      back={at > 0 && !fixing ? () => go(at - 1) : undefined}
      top={
        <>
          {t.step} {at + 1} {t.of} {JOIN.length}
        </>
      }
    >
      <form className="jn__main" onSubmit={submit} noValidate aria-labelledby="jn-head">
        <div className="jn__head">
          <span className="jn__bar" aria-hidden>
            {JOIN.map((k, i) => (
              <span key={k} data-on={i <= at || undefined} />
            ))}
          </span>
          <h1 ref={head} tabIndex={-1} id="jn-head">
            {t.steps[step]}
          </h1>
          <p className="lgn__lead">{t.lead}</p>
        </div>

        <div className="jn__pane" ref={pane}>
          {step === "you" && (
            <>
              {text("name", { hint: t.nameHint, autoComplete: "name" })}
              <Birthday id="jn-birth" label={t.birth} icon="calendar" value={p.birth} bad={bad("birth")} locale={locale} onChange={put("birth")} />
              <Choice id="jn-gender" label={t.gender} value={p.gender} options={list(t.genders)} bad={bad("gender")} onChange={put("gender")} />
              {text("idNo", { dir: "ltr" })}
              {text("file", { dir: "ltr", inputMode: "numeric", hint: t.fileHint, aside: extra })}
            </>
          )}
          {step === "contact" && (
            <>
              {text("phone", { type: "tel", dir: "ltr", autoComplete: "tel" })}
              {text("city", { autoComplete: "address-level2" })}
              <h3>{t.ec}</h3>
              {text("ecName")}
              <Pick id="jn-ecRel" icon="user" label={t.ecRel} first={t.pick} value={p.ecRel} options={list(t.rels)} bad={bad("ecRel")} onChange={put("ecRel")} />
              {text("ecPhone", { type: "tel", dir: "ltr" })}
            </>
          )}
          {step === "health" && (
            <>
              {/* The marks around each type keep O- from reading as -O in Arabic. */}
              <Pick
                id="jn-blood"
                icon="droplet"
                label={t.blood}
                first={t.pick}
                value={p.blood}
                options={[...BLOODS.map((b) => [b, `\u200e${b}\u200e`] as [string, string]), ["?", t.unknown]]}
                bad={bad("blood")}
                onChange={put("blood")}
              />
              {text("meds", { hint: t.medsHint, aside: extra })}
              <Choice
                id="jn-allergy"
                label={t.allergy}
                value={p.allergy}
                options={[
                  ["no", t.no],
                  ["yes", t.yes],
                ]}
                bad={bad("allergy")}
                onChange={put("allergy")}
              />
              {p.allergy === "yes" && text("allergies")}
              <Choice id="jn-conditions" many label={t.conditions} value={p.conditions} options={list(t.conds)} bad={bad("conditions")} onChange={cond} />
              {p.conditions.includes("other") && text("condText")}
            </>
          )}
          {step === "cover" && (
            <>
              <Choice id="jn-payer" label={t.payer} value={p.payer} options={list(t.payers)} bad={bad("payer")} onChange={put("payer")} />
              {p.payer === "private" && text("insurer")}
              {p.payer && p.payer !== "self" && text("policy", { dir: "ltr" })}
            </>
          )}
          {said &&
            (Object.keys(said) as (keyof typeof said)[]).map((k, i) => (
              <section key={k} className="jn__sum" aria-labelledby={`jn-s-${k}`}>
                <div>
                  <h3 id={`jn-s-${k}`}>{t.steps[k]}</h3>
                  <button
                    type="button"
                    className="ppc__all"
                    aria-label={`${t.edit}: ${t.steps[k]}`}
                    onClick={() => {
                      setFixing(true);
                      go(i);
                    }}
                  >
                    {t.edit}
                  </button>
                </div>
                <dl>
                  {said[k]
                    .filter(([, v]) => v)
                    .map(([q, v]) => (
                      <div key={q}>
                        <dt>{q}</dt>
                        <dd>
                          <bdi>{v}</bdi>
                        </dd>
                      </div>
                    ))}
                </dl>
              </section>
            ))}
        </div>

        <div className="jn__foot">
          <p className="fld__hint">{t.demo}</p>
          <button type="submit" className="ppb ppb--acc">
            {step === "check" ? t.finish : t.next}
          </button>
        </div>
      </form>
    </Frame>
  );
}
