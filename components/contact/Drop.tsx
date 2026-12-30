"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "../icons";

/** A dropdown in the form's thin-line style, its list set as the booking form's. Arrow keys, Home, End, first letters, Enter and Escape all work. */
export function Drop({
  id,
  label,
  value,
  placeholder,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  placeholder?: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ s: "", at: 0 });
  const on = options.findIndex((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !box.current!.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  // Only the list scrolls to the option, never the page.
  useEffect(() => {
    const ul = list.current;
    const li = ul?.children[active] as HTMLElement | undefined;
    if (!ul || !li) return;
    if (li.offsetTop < ul.scrollTop) ul.scrollTop = li.offsetTop;
    else if (li.offsetTop + li.offsetHeight > ul.scrollTop + ul.clientHeight) ul.scrollTop = li.offsetTop + li.offsetHeight - ul.clientHeight;
  }, [open, active]);

  const show = () => {
    setActive(Math.max(0, on));
    setOpen(true);
  };
  const pick = (i: number) => {
    onChange(options[i].value);
    setOpen(false);
  };
  const onKey = (e: React.KeyboardEvent) => {
    const last = options.length - 1;
    const to = { ArrowDown: Math.min(last, active + 1), ArrowUp: Math.max(0, active - 1), Home: 0, End: last }[e.key];
    if (e.key === "Tab") return setOpen(false);
    if (e.key === "Escape") {
      if (open) e.preventDefault();
      return setOpen(false);
    }
    if (e.key === "Enter" || e.key === " " || to !== undefined) {
      e.preventDefault();
      if (!open) show();
      else if (to !== undefined) setActive(to);
      else pick(active);
      return;
    }
    if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = typed.current;
    t.s = e.timeStamp - t.at > 700 ? e.key : t.s + e.key;
    t.at = e.timeStamp;
    const hit = options.findIndex((o) => o.label.toLowerCase().startsWith(t.s.toLowerCase()));
    if (hit < 0) return;
    setOpen(true);
    setActive(hit);
  };

  return (
    <div className="drop" ref={box} data-open={open || undefined}>
      <span className="drop__label" id={`${id}-l`}>
        {label}
      </span>
      <button
        type="button"
        id={id}
        className="drop__btn"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-l ${id}`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKey}
      >
        {on < 0 ? <span className="drop__none">{placeholder}</span> : options[on].label}
        <Icon name="chevron-down" size={16} stroke={1.25} className="drop__chev" />
      </button>
      <ul className="drop__list" id={`${id}-list`} role="listbox" aria-labelledby={`${id}-l`} ref={list} hidden={!open} data-lenis-prevent="">
        {options.map((o, i) => (
          <li key={o.value} id={`${id}-${i}`} role="option" aria-selected={i === on} className="pop__opt" data-active={i === active || undefined} onPointerMove={() => setActive(i)} onClick={() => pick(i)}>
            <span>{o.label}</span>
            {i === on && <Icon name="check" size={14} className="pop__tick" />}
          </li>
        ))}
      </ul>
    </div>
  );
}
