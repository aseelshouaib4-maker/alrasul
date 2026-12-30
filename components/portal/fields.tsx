"use client";

import { useState, type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import { Icon, type IconName } from "../icons";
import type { Locale } from "@/lib/content";
import DateParts from "../DateParts";
import Select from "../Select";

/** What went wrong, in words, under the field it belongs to. */
export function Bad({ id, children }: { id: string; children?: ReactNode }) {
  return (
    <span className="fld__bad" id={id} role="alert">
      {children && (
        <>
          <Icon name="alert" size={16} stroke={1.75} />
          {children}
        </>
      )}
    </span>
  );
}

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> & {
  id: string;
  label: string;
  /** Stands at the start of the line. */
  icon: IconName;
  hint?: string;
  bad?: string | false;
  /** The answer is complete: a tick at the end of the line. */
  ok?: boolean;
  /** A word at the end of the line. */
  aside?: ReactNode;
  /** A button inside the field, at its end. */
  end?: ReactNode;
  ref?: Ref<HTMLInputElement>;
  onChange: (v: string) => void;
};

/** The green tick at the end of a line that is right. */
const Tick = () => (
  <span className="fld__ok" aria-hidden>
    <Icon name="check" size={11} stroke={3} />
  </span>
);

/**
 * One answer on its own line: an icon, the label, a tick once it is right; then
 * a hint, or the error in words. The label rests on the line and steps up above
 * the answer once there is one, so it never disappears.
 */
export function Field({ id, label, icon, hint, bad, ok, aside, end, onChange, ...input }: FieldProps) {
  return (
    <div className="fld">
      <div className="fld__box" data-bad={bad ? "" : undefined} data-on={input.value || input.type === "date" ? "" : undefined}>
        <Icon name={icon} size={20} className="fld__ico" />
        <span className="fld__in">
          <label htmlFor={id}>{label}</label>
          <input id={id} aria-invalid={bad ? true : undefined} aria-describedby={`${id}-hint ${id}-bad`} onChange={(e) => onChange(e.target.value)} {...input} />
        </span>
        {aside}
        {ok && !bad && <Tick />}
        {end}
      </div>
      {hint && !bad && (
        <span className="fld__hint" id={`${id}-hint`}>
          {hint}
        </span>
      )}
      <Bad id={`${id}-bad`}>{bad}</Bad>
    </div>
  );
}

/** A password field that can be read while it is typed. */
export function Password({ show, hide, ...props }: FieldProps & { show: string; hide: string }) {
  const [on, setOn] = useState(false);
  return (
    <Field
      {...props}
      type={on ? "text" : "password"}
      dir="ltr"
      autoCapitalize="none"
      spellCheck={false}
      end={
        <button type="button" className="fld__eye" aria-label={on ? hide : show} title={on ? hide : show} onClick={() => setOn(!on)}>
          <Icon name={on ? "eye-off" : "eye"} size={18} />
        </button>
      }
    />
  );
}

/** A date years back: day, month and year from our own lists. */
export function Birthday({ id, label, icon, value, bad, locale, onChange }: { id: string; label: string; icon: IconName; value: string; bad?: string | false; locale: Locale; onChange: (v: string) => void }) {
  return (
    <div className="fld">
      <div className="fld__box" data-bad={bad ? "" : undefined} data-on="">
        <Icon name={icon} size={20} className="fld__ico" />
        <span className="fld__in">
          <label htmlFor={id}>{label}</label>
          <DateParts id={id} label={label} value={value} from={1910} to={new Date().getFullYear()} locale={locale} aria-invalid={bad ? true : undefined} aria-describedby={`${id}-bad`} onChange={onChange} />
        </span>
        {value && !bad && <Tick />}
      </div>
      <Bad id={`${id}-bad`}>{bad}</Bad>
    </div>
  );
}

/** A choice from a list. */
export function Pick({
  id,
  label,
  icon,
  first,
  value,
  options,
  bad,
  onChange,
}: {
  id: string;
  label: string;
  icon: IconName;
  first: string;
  value: string;
  options: [string, string][];
  bad?: string | false;
  onChange: (v: string) => void;
}) {
  return (
    <div className="fld">
      <div className="fld__box" data-bad={bad ? "" : undefined} data-on="">
        <Icon name={icon} size={20} className="fld__ico" />
        <span className="fld__in">
          <label htmlFor={id}>{label}</label>
          <Select id={id} value={value} placeholder={first} chevron={16} aria-invalid={bad ? true : undefined} aria-describedby={`${id}-bad`} options={options.map(([k, v]) => ({ value: k, label: v }))} onChange={onChange} />
        </span>
        {value && !bad && <Tick />}
      </div>
      <Bad id={`${id}-bad`}>{bad}</Bad>
    </div>
  );
}

/** Answers shown as buttons: one of them, or several. Real radios and checkboxes underneath. */
export function Choice({
  id,
  label,
  value,
  options,
  many,
  bad,
  onChange,
}: {
  id: string;
  label: string;
  value: string | string[];
  options: [string, string][];
  many?: boolean;
  bad?: string | false;
  onChange: (v: string) => void;
}) {
  return (
    <fieldset className="fld" aria-describedby={`${id}-bad`}>
      <legend>{label}</legend>
      <div className="fld__opts">
        {options.map(([k, v], i) => (
          <label key={k} className="fld__opt">
            <input
              id={i === 0 ? id : undefined}
              type={many ? "checkbox" : "radio"}
              name={id}
              value={k}
              checked={many ? value.includes(k) : value === k}
              aria-invalid={bad ? true : undefined}
              onChange={() => onChange(k)}
            />
            <span>
              <Icon name="check" size={14} stroke={2.25} />
              {v}
            </span>
          </label>
        ))}
      </div>
      <Bad id={`${id}-bad`}>{bad}</Bad>
    </fieldset>
  );
}
