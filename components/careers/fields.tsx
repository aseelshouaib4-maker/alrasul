"use client";

import { useRef, useState } from "react";
import { careersDictionaries, type Vacancy } from "@/lib/careers";
import { LEVELS, type FieldDef } from "@/lib/careersForm";
import { useSite } from "../SiteContext";
import { Icon } from "../icons";
import DateParts from "../DateParts";
import Select from "../Select";
import { ListPicker } from "../Pickers";

const MAX = 5 * 1024 * 1024;
const okFile = (f: File) => /\.(pdf|docx?)$/i.test(f.name) && f.size <= MAX;
/** Kept left to right in Arabic too (the marks are invisible). */
const ltr = (s: string) => `\u200e${s}\u200e`;
const today = () => new Date().toISOString().slice(0, 10);

/** What is wrong with an answer, if anything. */
export type Wrong = "required" | "pick" | "badEmail" | "badPhone" | "badDate";
export function check(f: FieldDef, value: string): Wrong | null {
  const v = value.trim();
  if (!v) return f.opt ? null : f.type && ["select", "choice", "role", "level"].includes(f.type) ? "pick" : "required";
  if (f.type === "email" && !/^\S+@\S+\.\S+$/.test(v)) return "badEmail";
  if (f.type === "tel" && v.replace(/[^\d\u0660-\u0669]/g, "").length < 7) return "badPhone";
  if (f.type === "date" && (v > today() || v < "1920")) return "badDate";
  return null;
}

type Props = {
  f: FieldDef;
  /** the answer's key in the application: "you.name", "edu.0.place" */
  id: string;
  value: string;
  onChange: (v: string) => void;
  wrong?: Wrong;
  items: Vacancy[];
  cv: File | null;
  setCv: (f: File | null) => void;
};

/** One question, drawn by its kind. Its label is always in sight, and what is wrong is said under it. */
export function Field({ f, id, value, onChange, wrong, items, cv, setCv }: Props) {
  const { locale } = useSite();
  const t = careersDictionaries[locale].form;
  const bad = wrong && (
    <em className="af__bad" id={`${id}-w`}>
      {t[wrong]}
    </em>
  );
  const label = (
    <>
      {f.label[locale]}
      {f.opt && f.type !== "level" && <small> {t.optional}</small>}
    </>
  );
  const cls = `af cform__field ${f.wide ? "cform__field--wide" : ""}`;
  const a11y = { "aria-invalid": wrong ? true : undefined, "aria-describedby": wrong ? `${id}-w` : undefined };

  if (f.type === "role")
    return (
      <div className={`${cls} af--role`} data-key={id} data-full={!!value || undefined}>
        <ListPicker
          name={id}
          label={f.label[locale]}
          icon="id-card"
          placeholder={t.rolePh}
          value={value}
          options={[{ value: "any", label: t.any }, ...items.map((x) => ({ value: x.slug, label: x.title, hint: x.dept }))]}
          onChange={onChange}
          searchLabel={t.search}
          emptyText={t.none}
          invalid={!!wrong}
        />
        {bad}
      </div>
    );

  if (f.type === "choice")
    return (
      <fieldset className={`${cls} af--choice`} data-key={id} aria-describedby={a11y["aria-describedby"]}>
        <legend>{label}</legend>
        <div>
          {f.options!.map((x) => (
            <label key={x.v}>
              <input type="radio" name={id} value={x.v} checked={value === x.v} onChange={() => onChange(x.v)} />
              <span>{x.l[locale]}</span>
            </label>
          ))}
        </div>
        {bad}
      </fieldset>
    );

  // Fair, good, excellent: three bars that fill up to the answer, and its name beside them.
  if (f.type === "level") {
    const at = LEVELS.findIndex((x) => x.v === value);
    return (
      <fieldset className="af af--level" data-key={id}>
        <legend>{label}</legend>
        <div>
          {LEVELS.map((x, i) => (
            <label key={x.v} data-on={i <= at}>
              <input type="radio" name={id} value={x.v} checked={value === x.v} onChange={() => onChange(x.v)} />
              <span className="sr-only">{x.l[locale]}</span>
            </label>
          ))}
        </div>
        <output aria-hidden>{LEVELS[at]?.l[locale] ?? "–"}</output>
      </fieldset>
    );
  }

  if (f.type === "file") return <CvDrop id={id} label={label} cv={cv} setCv={setCv} />;

  if (f.type === "date")
    return (
      <div className={cls} data-key={id} data-full={!!value || undefined}>
        <span>{label}</span>
        <DateParts line value={value} onChange={onChange} from={f.auto === "bday" ? 1940 : 1970} to={Number(today().slice(0, 4))} locale={locale} label={f.label[locale]} {...a11y} />
        {bad}
      </div>
    );

  return (
    <label className={cls} data-key={id} data-full={!!value || undefined}>
      <span>{label}</span>
      {f.type === "select" ? (
        <Select
          line
          value={value}
          placeholder={t.choose}
          options={[{ value: "", label: t.choose }, ...f.options!.map((x) => ({ value: x.v, label: x.l[locale] }))]}
          onChange={onChange}
          {...a11y}
        />
      ) : (
        <input
          type={f.type ?? "text"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={f.auto ?? "off"}
          inputMode={f.type === "tel" ? "tel" : undefined}
          dir={f.type === "tel" || f.type === "email" ? "ltr" : undefined}
          data-empty={!value || undefined}
          {...a11y}
        />
      )}
      {bad}
    </label>
  );
}

/** The CV: chosen or dropped. It stays on the visitor's computer until sending is connected. */
function CvDrop({ id, label, cv, setCv }: { id: string; label: React.ReactNode; cv: File | null; setCv: (f: File | null) => void }) {
  const { locale } = useSite();
  const t = careersDictionaries[locale].form;
  const [over, setOver] = useState(false);
  const [wrong, setWrong] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const take = (f?: File | null) => {
    if (!f) return;
    const ok = okFile(f);
    setWrong(!ok);
    setCv(ok ? f : null);
  };

  return (
    <div className="af cform__field--wide" data-key={id}>
      <p className="af__label" id="cv-l">
        {label}
      </p>
      <label
        className="cvdrop"
        data-over={over}
        data-full={!!cv}
        data-bad={wrong || undefined}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          take(e.dataTransfer.files[0]);
        }}
      >
        <input ref={file} type="file" accept=".pdf,.doc,.docx" aria-labelledby="cv-l cv-t" aria-describedby="cv-r" onChange={(e) => take(e.target.files?.[0])} />
        <Icon name={cv ? "check" : "upload"} size={28} />
        <span className="cvdrop__t">
          <strong id="cv-t">{cv ? <bdi>{cv.name}</bdi> : t.drop}</strong>
          <small id="cv-r" aria-live="polite">
            {wrong ? t.wrong : cv ? ltr(`${Math.max(1, Math.round(cv.size / 1024))} KB`) : t.rules}
          </small>
        </span>
      </label>
      {cv && (
        <button
          type="button"
          className="tlink cvdrop__x"
          onClick={() => {
            setCv(null);
            if (file.current) file.current.value = "";
          }}
        >
          {t.remove}
        </button>
      )}
    </div>
  );
}
