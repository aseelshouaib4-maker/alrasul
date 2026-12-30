"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./icons";
import { usePopover } from "./Pickers";

export type SelectOption = { value: string; label: string; disabled?: boolean };

/**
 * The site's dropdown, in place of the browser's <select> everywhere (L-141).
 * It is a button that opens our own list, so it looks the same on every
 * browser and phone, and works from the keyboard as a <select> does: arrows,
 * Home and End, typing the first letters, Enter, Escape. For a long list that
 * needs a search field use ListPicker (Pickers.tsx).
 *
 * By itself it takes the look of the field around it; `line` gives it the thin
 * line of the forms. Name it with a <label> around it or `htmlFor` its `id`,
 * or with `aria-label`. `placeholder` shows while nothing is chosen; add an
 * option with the value "" if people may go back to nothing.
 */
export default function Select({
  value,
  options,
  onChange,
  placeholder = "",
  line = false,
  chevron = 18,
  min = 0,
  className = "",
  id,
  name,
  ...aria
}: {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  /** The forms' look: a thin line under it. */
  line?: boolean;
  /** Size of the arrow. */
  chevron?: number;
  /** The open list is as wide as the field, and at least this wide. */
  min?: number;
  className?: string;
  id?: string;
  /** Sends the value with the form. */
  name?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  "aria-required"?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const close = useCallback(() => setOpen(false), []);
  const { anchor, panel } = usePopover(open, close);

  const current = options.find((o) => o.value === value);
  const chosen = options.findIndex((o) => o.value === value);
  const free = (i: number, step: number) => {
    while (options[i]?.disabled) i += step;
    return options[i] ? i : -1;
  };
  const show = (i = chosen) => {
    setActive(Math.max(0, i >= 0 ? i : free(0, 1)));
    setOpen(true);
  };
  const pick = (i: number) => {
    const o = options[i];
    if (!o || o.disabled) return;
    if (o.value !== value) onChange(o.value);
    setOpen(false);
  };

  // Scrolls the list only, never the page behind it.
  useEffect(() => {
    const box = list.current;
    const el = box?.children[active] as HTMLElement | undefined;
    if (!open || !box || !el) return;
    if (el.offsetTop < box.scrollTop) box.scrollTop = el.offsetTop - 6;
    else if (el.offsetTop + el.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = el.offsetTop + el.offsetHeight - box.clientHeight + 6;
  }, [active, open]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const { key } = e;
    if (e.ctrlKey || e.metaKey) return;
    const now = Date.now();
    const typing = typed.current.text !== "" && now - typed.current.at < 700;
    // Letters go to the next name that starts with them.
    if (key.length === 1 && (key !== " " || typing)) {
      e.preventDefault();
      const text = (typing ? typed.current.text : "") + key.toLocaleLowerCase();
      typed.current = { text, at: now };
      const from = open ? active : Math.max(0, chosen);
      const start = text.length === 1 ? from + 1 : from;
      for (let n = 0; n < options.length; n++) {
        const i = (start + n) % options.length;
        if (options[i].disabled || !options[i].label.toLocaleLowerCase().startsWith(text)) continue;
        if (open) setActive(i);
        else show(i);
        break;
      }
      return;
    }
    if (!open) {
      if (key !== "ArrowDown" && key !== "ArrowUp") return; // Enter and Space press the button
      e.preventDefault();
      show();
      return;
    }
    const to = { ArrowDown: free(active + 1, 1), ArrowUp: free(active - 1, -1), Home: free(0, 1), End: free(options.length - 1, -1) }[key];
    if (to !== undefined) {
      e.preventDefault();
      if (to >= 0) setActive(to);
    } else if (key === "Enter" || key === " ") {
      e.preventDefault();
      pick(active);
    } else if (key === "Escape") {
      e.preventDefault();
      e.stopPropagation(); // closes the list, not the window it may be in
      setOpen(false);
    } else if (key === "Tab") setOpen(false);
  };

  return (
    <>
      <button
        ref={anchor}
        type="button"
        id={id}
        className={`sel${line ? " sel--line" : ""} ${className}`.trim()}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${uid}-list` : undefined}
        aria-activedescendant={open ? `${uid}-${active}` : undefined}
        data-empty={!value || undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        onBlur={close}
        {...aria}
      >
        <span className="sel__value">{current?.label ?? placeholder}</span>
        <Icon name="chevron-down" size={chevron} stroke={1.5} className="sel__chev" />
      </button>
      {name && <input type="hidden" name={name} value={value} />}
      {open &&
        createPortal(
          // The press must not take the focus from the button, or the list would close under it.
          <div ref={panel} className="pop" data-min={min} data-lenis-prevent="" onMouseDown={(e) => e.preventDefault()}>
            <ul className="pop__list sel__list" id={`${uid}-list`} role="listbox" aria-label={aria["aria-label"]} aria-labelledby={aria["aria-labelledby"]} ref={list}>
              {options.map((o, i) => (
                <li
                  key={o.value}
                  id={`${uid}-${i}`}
                  role="option"
                  aria-selected={o.value === value}
                  aria-disabled={o.disabled || undefined}
                  data-active={i === active || undefined}
                  className="pop__opt"
                  onMouseMove={() => i !== active && !o.disabled && setActive(i)}
                  onClick={() => pick(i)}
                >
                  <span className="pop__opt-text">{o.label}</span>
                  {o.value === value && o.label !== placeholder && <Icon name="check" size={16} className="pop__tick" />}
                </li>
              ))}
            </ul>
          </div>,
          document.body,
        )}
    </>
  );
}
