"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type InputHTMLAttributes } from "react";
import { contactDictionaries, DIRECTIONS } from "@/lib/contact";
import { MAP } from "@/lib/map";
import { useSite } from "../SiteContext";
import { Cta } from "../ui";
import { Icon } from "../icons";
import { SecHead } from "../about/parts";

const EMPTY = { first: "", last: "", email: "", message: "" };
type Key = keyof typeof EMPTY;
const KEYS = Object.keys(EMPTY) as Key[];

/**
 * 02 · Half map, half form, like the homepage's contact section: the map runs
 * to the edge of the screen and the form takes the other half. The streets are
 * drawn from OpenStreetMap data kept in lib/map.ts, so no map service is asked
 * and no cookie is set; the hospital is at 0 0, the middle of the drawing. The
 * form is not connected yet: sending only shows the thanks.
 */
export function Write() {
  const { locale } = useSite();
  const c = contactDictionaries[locale];
  const f = c.form;
  const [data, setData] = useState(EMPTY);
  const [bad, setBad] = useState<Key[]>([]);
  const [sent, setSent] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const thanks = useRef<HTMLParagraphElement>(null);
  const was = useRef(false);

  // The thanks takes the focus; writing again gives it back to the first field.
  useEffect(() => {
    if (sent) thanks.current?.focus({ preventScroll: true });
    else if (was.current) form.current?.querySelector("input")?.focus({ preventScroll: true });
    was.current = sent;
  }, [sent]);

  const wrong = (k: Key) => !data[k].trim() || (k === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data[k].trim()));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const miss = KEYS.filter(wrong);
    setBad(miss);
    if (miss.length) return form.current!.querySelector<HTMLElement>(`[name="${miss[0]}"]`)?.focus();
    setData(EMPTY);
    setSent(true);
  };

  const field = (k: Key, props: InputHTMLAttributes<HTMLInputElement> = {}) => {
    const no = bad.includes(k);
    const shared = {
      id: `ct-${k}`,
      name: k,
      value: data[k],
      required: true,
      "aria-invalid": no || undefined,
      "aria-describedby": no ? `ct-${k}-bad` : undefined,
      onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setData({ ...data, [k]: e.target.value });
        setBad(bad.filter((b) => b !== k));
      },
    };
    return (
      <div className={`cform__field ${k === "email" || k === "message" ? "cform__field--wide" : ""}`}>
        <label htmlFor={shared.id}>
          <span>{f[k]}</span>
        </label>
        {k === "message" ? <textarea rows={3} {...shared} /> : <input {...props} {...shared} />}
        {no && (
          <p className="wrt__bad" id={`ct-${k}-bad`}>
            {k === "email" ? f.badEmail : f.required}
          </p>
        )}
      </div>
    );
  };

  return (
    <section className="wrt">
      <div className="wrt__map" id="map">
        <div className="wrt__stage" dir="ltr" data-wipe="">
          <svg viewBox="-300 -300 600 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${c.map.region}. ${c.address}`}>
            <path className="wrt__local" d={MAP.local} />
            <path className="wrt__mid" d={MAP.links} />
            <path className="wrt__mid" d={MAP.mid} />
            <path className="wrt__main" d={MAP.main} />
            <path className="wrt__site" d={MAP.site} />
          </svg>
          <svg className="wrt__pin" viewBox="0 0 36 46" aria-hidden>
            <path fillRule="evenodd" d="M18 0a18 18 0 0 1 18 18c0 11-11 21-18 28C11 39 0 29 0 18A18 18 0 0 1 18 0Zm0 11.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Z" />
          </svg>
        </div>
        <p className="wrt__foot">
          <a className="tlink" href={DIRECTIONS} target="_blank" rel="noopener noreferrer">
            {c.map.go}
          </a>
          <a className="wrt__credit" dir="ltr" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
            © OpenStreetMap
          </a>
        </p>
      </div>

      <div className="wrt__side" id="message">
        <SecHead index="02" label={f.title} lines={f.lines} />
        {sent ? (
          <div className="cform cform--done">
            <Icon name="check" size={23} />
            <p className="wrt__thanks" ref={thanks} tabIndex={-1} role="status">
              {f.sent}
            </p>
            <button type="button" className="tlink" onClick={() => setSent(false)}>
              {f.again}
            </button>
          </div>
        ) : (
          <form className="cform" ref={form} onSubmit={submit} noValidate aria-label={f.title} data-reveal="">
            {field("first", { autoComplete: "given-name" })}
            {field("last", { autoComplete: "family-name" })}
            {field("email", { type: "email", inputMode: "email", autoComplete: "email", autoCapitalize: "none", spellCheck: false, dir: "ltr" })}
            {field("message")}
            <Cta type="submit">{f.send}</Cta>
          </form>
        )}
      </div>
    </section>
  );
}
