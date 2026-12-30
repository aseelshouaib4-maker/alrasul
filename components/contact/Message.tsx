"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { contactDictionaries } from "@/lib/contact";
import { departmentsDictionaries } from "@/lib/departments";
import { useSite } from "../SiteContext";
import { SecHead } from "../about/parts";
import { Icon } from "../icons";
import { Cta } from "../ui";

const EMPTY = { name: "", phone: "", dept: "", date: "", msg: "" };
type Key = keyof typeof EMPTY;

/**
 * NOT PICKED YET (option F1): what happens after a message, beside the form on
 * a white card. One form for a question, a complaint or a thank you; the last
 * two also ask for the department and the day. The form is not connected:
 * sending only shows the thanks.
 */
export function Message({ index }: { index: string }) {
  const { locale } = useSite();
  const c = contactDictionaries[locale].form;
  const depts = departmentsDictionaries[locale].items;
  const [kind, setKind] = useState(0);
  const [data, setData] = useState(EMPTY);
  const [bad, setBad] = useState<Key[]>([]);
  const [sent, setSent] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const thanks = useRef<HTMLParagraphElement>(null);
  const was = useRef(false);
  const k = c.types[kind];

  // The thanks takes the focus; writing again gives it back to the first field.
  useEffect(() => {
    if (sent) thanks.current?.focus({ preventScroll: true });
    else if (was.current) form.current?.querySelector("input")?.focus({ preventScroll: true });
    was.current = sent;
  }, [sent]);

  // The department and the day help, but nobody is stopped for not knowing them.
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const miss = (["name", "phone", "msg"] as Key[]).filter((x) => !data[x].trim() || (x === "phone" && data.phone.replace(/\D/g, "").length < 7));
    setBad(miss);
    if (miss.length) return form.current!.querySelector<HTMLElement>(`[name="${miss[0]}"]`)?.focus();
    setData(EMPTY);
    setSent(true);
  };

  const field = (key: Key, label: string, input: (p: object) => ReactNode, wide = false) => {
    const no = bad.includes(key);
    return (
      <div className={`cform__field ${wide ? "cform__field--wide" : ""}`}>
        <label htmlFor={`ct-${key}`}>
          <span>{label}</span>
        </label>
        {input({
          id: `ct-${key}`,
          name: key,
          value: data[key],
          "aria-invalid": no || undefined,
          "aria-describedby": no ? `ct-${key}-bad` : undefined,
          onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
            setData({ ...data, [key]: e.target.value });
            setBad(bad.filter((b) => b !== key));
          },
        })}
        {no && (
          <p className="msg__bad" id={`ct-${key}-bad`}>
            {key === "phone" && data.phone.trim() ? c.badPhone : c.required}
          </p>
        )}
      </div>
    );
  };

  return (
    <section className="msg" id="message">
      <div className="msg__side">
        <SecHead index={index} label={c.label} lines={[c.title]} />
        <p className="msg__text" data-reveal="">
          {c.text}
        </p>
        <h3 data-reveal="">{c.next}</h3>
        <ol>
          {c.steps.map((s, i) => (
            <li key={s.t} data-reveal="">
              <span aria-hidden>{i + 1}</span>
              <div>
                <b>{s.t}</b>
                <p>{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="msg__card" data-reveal="">
        {sent ? (
          <div className="cform cform--done">
            <Icon name="check" size={23} />
            <p ref={thanks} tabIndex={-1} role="status">
              {c.sent}
            </p>
            <button type="button" className="tlink" onClick={() => setSent(false)}>
              {c.again}
            </button>
          </div>
        ) : (
          <>
            <div className="msg__kinds" role="group" aria-label={c.label}>
              {c.types.map((t, i) => (
                <button type="button" key={t.name} aria-pressed={kind === i} onClick={() => setKind(i)}>
                  {t.name}
                </button>
              ))}
            </div>
            <form className="cform" ref={form} onSubmit={submit} noValidate aria-label={k.name}>
              {field("name", c.name, (p) => <input autoComplete="name" required {...p} />)}
              {field("phone", c.phone, (p) => <input type="tel" inputMode="tel" autoComplete="tel" dir="ltr" required {...p} />)}
              {k.visit &&
                field("dept", c.dept, (p) => (
                  <select {...p}>
                    <option value="">{c.deptPick}</option>
                    {depts.map((d) => (
                      <option key={d.slug} value={d.slug}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                ))}
              {k.visit && field("date", c.date, (p) => <input type="date" {...p} />)}
              {field("msg", k.msg, (p) => <textarea rows={k.visit ? 3 : 6} required {...p} />, true)}
              <Cta reveal="none" type="submit">
                {k.send}
              </Cta>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
