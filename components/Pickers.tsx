"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon, type IconName } from "./icons";

/* --------------------------------------------------------------------------
   Shared popover: rendered into <body> so no section's overflow can clip it,
   and kept glued to its field while the page scrolls.
   -------------------------------------------------------------------------- */
export function usePopover(open: boolean, close: (refocus: boolean) => void) {
  const anchor = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!open) return;
    let raf = 0;
    const place = () => {
      const a = anchor.current;
      const p = panel.current;
      if (a && p) {
        const r = a.getBoundingClientRect();
        const vw = document.documentElement.clientWidth;
        const w = Math.min(Math.max(r.width, p.dataset.min ? Number(p.dataset.min) : 0), vw - 24);
        const h = p.offsetHeight;
        const below = innerHeight - r.bottom;
        const top = below >= h + 12 || below > r.top ? r.bottom + 8 : r.top - h - 8;
        const rtl = document.documentElement.dir === "rtl";
        let left = rtl ? r.right - w : r.left;
        left = Math.min(Math.max(12, left), vw - w - 12);
        p.style.width = `${w}px`;
        p.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
      }
      raf = requestAnimationFrame(place);
    };
    place();
    return () => cancelAnimationFrame(raf);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!anchor.current?.contains(t) && !panel.current?.contains(t)) close(false);
    };
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [open, close]);

  return { anchor, panel };
}

function Popover({
  open,
  panel,
  min,
  label,
  children,
  onKeyDown,
  onBlur,
}: {
  open: boolean;
  panel: React.RefObject<HTMLDivElement | null>;
  min: number;
  label: string;
  children: React.ReactNode;
  onKeyDown?: (e: React.KeyboardEvent) => void;
  onBlur?: (e: React.FocusEvent) => void;
}) {
  if (!open) return null;
  return createPortal(
    <div
      ref={panel}
      className="pop"
      data-min={min}
      role="dialog"
      aria-label={label}
      onKeyDown={onKeyDown}
      onBlur={onBlur}
      data-lenis-prevent=""
    >
      {children}
    </div>,
    document.body,
  );
}

/* --------------------------------------------------------------------------
   Searchable list picker (department, doctor)
   -------------------------------------------------------------------------- */
export type Option = { value: string; label: string; hint?: string };

export function ListPicker({
  name,
  label,
  icon,
  placeholder,
  value,
  options,
  onChange,
  searchLabel,
  emptyText,
  invalid,
  triggerRef,
}: {
  name: string;
  label: string;
  icon: IconName;
  placeholder: string;
  value: string;
  options: Option[];
  onChange: (v: string) => void;
  searchLabel: string;
  emptyText: string;
  invalid?: boolean;
  triggerRef?: React.RefObject<HTMLButtonElement | null>;
}) {
  const uid = useId().replace(/:/g, "");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const close = useCallback((refocus: boolean) => {
    setOpen(false);
    setQuery("");
    if (refocus) requestAnimationFrame(() => anchor.current?.focus());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const { anchor, panel } = usePopover(open, close);
  useEffect(() => {
    if (triggerRef) triggerRef.current = anchor.current;
  });

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? options.filter((o) => `${o.label} ${o.hint ?? ""}`.toLowerCase().includes(q)) : options;
  }, [options, query]);
  const current = value ? options.find((o) => o.value === value) : undefined;

  useEffect(() => {
    if (!open) return;
    const i = Math.max(0, shown.findIndex((o) => o.value === value));
    setActive(i);
    search.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  useEffect(() => {
    list.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const pick = (o: Option) => {
    onChange(o.value);
    close(true);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(shown.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (shown[active]) pick(shown[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    } else if (e.key === "Tab") {
      close(false);
    }
  };

  return (
    <>
      <button
        ref={anchor}
        type="button"
        className="bw__field bw__trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={invalid || undefined}
        aria-labelledby={`${uid}-l ${uid}-v`}
        onClick={() => (open ? close(false) : setOpen(true))}
        onKeyDown={(e) => {
          if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        <span className="bw__label" id={`${uid}-l`}>
          <Icon name={icon} size={14} />
          {label}
        </span>
        <span className="bw__value" id={`${uid}-v`} data-empty={!current || undefined} title={current?.label}>
          {current ? current.label : placeholder}
        </span>
        <Icon name="chevron-down" size={14} stroke={1} className="bw__chev" />
      </button>
      <input type="hidden" name={name} value={value} />

      <Popover open={open} panel={panel} min={300} label={label} onKeyDown={onKey}>
        <div className="pop__search">
          <Icon name="search" size={14} />
          <input
            ref={search}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={`${uid}-list`}
            aria-activedescendant={shown[active] ? `${uid}-o${active}` : undefined}
            aria-autocomplete="list"
            aria-label={searchLabel}
            placeholder={searchLabel}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
          />
        </div>
        <ul className="pop__list" id={`${uid}-list`} role="listbox" aria-label={label} ref={list}>
          {shown.map((o, i) => (
            <li
              key={o.value}
              id={`${uid}-o${i}`}
              data-i={i}
              role="option"
              aria-selected={o.value === value}
              data-active={i === active || undefined}
              className="pop__opt"
              onMouseMove={() => setActive(i)}
              onClick={() => pick(o)}
            >
              <span className="pop__opt-text">
                <span>{o.label}</span>
                {o.hint && <span className="pop__hint">{o.hint}</span>}
              </span>
              {o.value === value && <Icon name="check" size={14} className="pop__tick" />}
            </li>
          ))}
          {!shown.length && <li className="pop__empty">{emptyText}</li>}
        </ul>
      </Popover>
    </>
  );
}

/* --------------------------------------------------------------------------
   Calendar date picker
   -------------------------------------------------------------------------- */
const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const fromIso = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addMonths = (d: Date, n: number) => {
  const t = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
  return new Date(t.getFullYear(), t.getMonth(), Math.min(d.getDate(), last));
};

export function DatePicker({
  name,
  label,
  placeholder,
  value,
  onChange,
  locale,
  prevLabel,
  nextLabel,
  invalid,
  triggerRef,
  min: first,
  max: last,
  line = false,
  id,
}: {
  name: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  locale: string;
  prevLabel: string;
  nextLabel: string;
  invalid?: boolean;
  triggerRef?: React.RefObject<HTMLButtonElement | null>;
  /** First and last day offered ("2026-12-30"); without them, today to six months ahead. */
  min?: string;
  max?: string;
  /** The forms' look, a thin line under it; its label is then the form's own. */
  line?: boolean;
  id?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const [open, setOpen] = useState(false);
  const [focus, setFocus] = useState<Date | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const close = useCallback((refocus: boolean) => {
    setOpen(false);
    if (refocus) requestAnimationFrame(() => anchor.current?.focus());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const { anchor, panel } = usePopover(open, close);
  useEffect(() => {
    if (triggerRef) triggerRef.current = anchor.current;
  });

  // Bookable window: today to six months ahead (computed on the client only).
  const today = useMemo(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const min = useMemo(() => (first ? fromIso(first) : today), [first, today]);
  const max = useMemo(() => (last ? fromIso(last) : addMonths(today, 6)), [last, today]);
  const clamp = (d: Date) => (d < min ? min : d > max ? max : d);

  const fmt = useMemo(() => new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "long", year: first ? "numeric" : undefined }), [locale, first]);
  const monthFmt = useMemo(() => new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }), [locale]);
  const dayFmt = useMemo(() => new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" }), [locale]);
  // Arabic has no short day names (they come out whole and run together), so it takes the one-letter ones.
  const wdFmt = useMemo(() => new Intl.DateTimeFormat(locale, { weekday: locale.startsWith("ar") ? "narrow" : "short" }), [locale]);
  const wdName = useMemo(() => new Intl.DateTimeFormat(locale, { weekday: "long" }), [locale]);
  const numFmt = useMemo(() => new Intl.NumberFormat(locale), [locale]);

  useEffect(() => {
    if (open) setFocus(clamp(value ? fromIso(value) : today));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  useEffect(() => {
    if (open && focus) grid.current?.querySelector<HTMLButtonElement>(`[data-day="${iso(focus)}"]`)?.focus();
  }, [open, focus]);

  // Weeks start on Monday.
  const weeks = useMemo(() => {
    if (!focus) return [];
    const first = new Date(focus.getFullYear(), focus.getMonth(), 1);
    const start = addDays(first, -((first.getDay() + 6) % 7));
    return Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d)));
  }, [focus]);
  const weekdays = useMemo(() => Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i)).map((d) => ({ short: wdFmt.format(d), name: wdName.format(d) })), [wdFmt, wdName]);

  const move = (d: Date) => setFocus(clamp(d));
  const rtl = typeof document !== "undefined" && document.documentElement.dir === "rtl";
  const onGridKey = (e: React.KeyboardEvent) => {
    if (!focus) return;
    const h = rtl ? -1 : 1;
    const map: Record<string, () => Date> = {
      ArrowRight: () => addDays(focus, h),
      ArrowLeft: () => addDays(focus, -h),
      ArrowDown: () => addDays(focus, 7),
      ArrowUp: () => addDays(focus, -7),
      PageDown: () => addMonths(focus, 1),
      PageUp: () => addMonths(focus, -1),
      Home: () => addDays(focus, -((focus.getDay() + 6) % 7)),
      End: () => addDays(focus, 6 - ((focus.getDay() + 6) % 7)),
    };
    if (map[e.key]) {
      e.preventDefault();
      move(map[e.key]());
    }
  };
  const onPanelKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    }
  };
  const onPanelBlur = (e: React.FocusEvent) => {
    if (!panel.current?.contains(e.relatedTarget as Node) && e.relatedTarget !== anchor.current) close(false);
  };

  const canPrev = focus && new Date(focus.getFullYear(), focus.getMonth(), 1) > min;
  const canNext = focus && new Date(focus.getFullYear(), focus.getMonth() + 1, 1) <= max;

  return (
    <>
      <button
        ref={anchor}
        type="button"
        id={id}
        className={line ? "sel sel--line" : "bw__field bw__trigger"}
        data-empty={!value || undefined}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-invalid={invalid || undefined}
        aria-labelledby={`${uid}-l ${uid}-v`}
        onClick={() => (open ? close(false) : setOpen(true))}
      >
        <span className={line ? "sr-only" : "bw__label"} id={`${uid}-l`}>
          {!line && <Icon name="calendar" size={14} />}
          {label}
        </span>
        <span className={line ? "sel__value" : "bw__value"} id={`${uid}-v`} data-empty={!value || undefined}>
          {value ? fmt.format(fromIso(value)) : placeholder}
        </span>
        {line ? <Icon name="calendar" size={18} stroke={1.5} className="sel__cal" /> : <Icon name="chevron-down" size={14} stroke={1} className="bw__chev" />}
      </button>
      <input type="hidden" name={name} value={value} />

      <Popover open={open} panel={panel} min={320} label={label} onKeyDown={onPanelKey} onBlur={onPanelBlur}>
        {focus && (
          <div className="cal">
            <div className="cal__head">
              <button type="button" className="cal__nav" aria-label={prevLabel} disabled={!canPrev} onClick={() => move(addMonths(focus, -1))}>
                <Icon name="chevron-left" size={16} stroke={1} />
              </button>
              <p className="cal__month" aria-live="polite">
                {monthFmt.format(focus)}
              </p>
              <button type="button" className="cal__nav" aria-label={nextLabel} disabled={!canNext} onClick={() => move(addMonths(focus, 1))}>
                <Icon name="chevron-right" size={16} stroke={1} />
              </button>
            </div>
            <div className="cal__grid" role="grid" aria-label={monthFmt.format(focus)} ref={grid} onKeyDown={onGridKey}>
              <div role="row" className="cal__row">
                {weekdays.map((w) => (
                  <span role="columnheader" className="cal__wd" key={w.name} aria-label={w.name}>
                    {w.short}
                  </span>
                ))}
              </div>
              {weeks.map((wk, wi) => (
                <div role="row" className="cal__row" key={wi}>
                  {wk.map((d) => {
                    const key = iso(d);
                    const out = d.getMonth() !== focus.getMonth();
                    const disabled = d < min || d > max;
                    const isFocus = key === iso(focus);
                    return (
                      <span role="gridcell" key={key} aria-selected={key === value}>
                        <button
                          type="button"
                          className="cal__day"
                          data-day={key}
                          data-out={out || undefined}
                          data-today={key === iso(today) || undefined}
                          data-selected={key === value || undefined}
                          disabled={disabled}
                          tabIndex={isFocus ? 0 : -1}
                          aria-label={dayFmt.format(d)}
                          onClick={() => {
                            onChange(key);
                            close(true);
                          }}
                        >
                          {numFmt.format(d.getDate())}
                        </button>
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}
      </Popover>
    </>
  );
}
