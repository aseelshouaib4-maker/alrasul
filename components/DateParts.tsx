"use client";

import { useEffect, useMemo, useState } from "react";
import type { Locale } from "@/lib/content";
import Select from "./Select";

const WORDS = { en: ["Day", "Month", "Year"], ar: ["اليوم", "الشهر", "السنة"] } as const;
const join = (p: string[]) => (p.every(Boolean) ? `${p[2]}-${p[1]}-${p[0]}` : "");
const split = (v: string) => (v ? v.split("-").reverse() : ["", "", ""]);

/**
 * A date that may be years back, such as a birthday: day, month and year, each
 * from our own list, in place of the browser's calendar (L-141). It gives
 * "2026-12-30", and "" until all three are chosen. For a day in the coming or
 * recent months use DatePicker (Pickers.tsx).
 */
export default function DateParts({
  value,
  onChange,
  from,
  to,
  locale,
  label,
  id,
  line = false,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
}: {
  value: string;
  onChange: (v: string) => void;
  /** First and last year offered. */
  from: number;
  to: number;
  locale: Locale;
  /** What the date is, read out with each part. */
  label: string;
  /** Goes on the day, the first of the three. */
  id?: string;
  line?: boolean;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}) {
  const [parts, setParts] = useState(() => split(value));
  // Follows the value when it is changed from outside, but keeps a half-chosen date.
  useEffect(() => {
    setParts((p) => (join(p) === value ? p : split(value)));
  }, [value]);

  const months = useMemo(() => {
    const f = new Intl.DateTimeFormat(locale === "ar" ? "ar-LB" : "en-GB", { month: "long" });
    return Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1).padStart(2, "0"), label: f.format(new Date(2024, i, 1)) }));
  }, [locale]);
  const days = (p: string[]) => (p[1] ? new Date(Number(p[2]) || 2024, Number(p[1]), 0).getDate() : 31);

  const set = (i: number, v: string) => {
    const next = parts.map((x, n) => (n === i ? v : x));
    if (Number(next[0]) > days(next)) next[0] = String(days(next)); // the 31st of a shorter month
    setParts(next);
    onChange(join(next));
  };

  const lists = [
    Array.from({ length: days(parts) }, (_, i) => ({ value: String(i + 1).padStart(2, "0"), label: String(i + 1) })),
    months,
    Array.from({ length: to - from + 1 }, (_, i) => ({ value: String(to - i), label: String(to - i) })),
  ];

  return (
    <span className="dparts" role="group" aria-label={label}>
      {lists.map((options, i) => (
        <Select
          key={i}
          id={i ? undefined : id}
          line={line}
          chevron={16}
          min={i === 1 ? 150 : 100}
          value={parts[i]}
          placeholder={WORDS[locale][i]}
          options={[{ value: "", label: WORDS[locale][i] }, ...options]}
          onChange={(v) => set(i, v)}
          aria-label={`${label}: ${WORDS[locale][i]}`}
          aria-invalid={invalid}
          aria-describedby={describedBy}
        />
      ))}
    </span>
  );
}
