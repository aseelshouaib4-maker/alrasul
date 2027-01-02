"use client";

import { departmentPageWords } from "@/lib/departmentPage";
import { getLenis } from "@/lib/lenis";
import { Icon } from "./icons";
import { useSite } from "./SiteContext";
import "./filter-sheet.css";

export type Choice<K extends string> = { key: K; label: string; /** how many it leaves in the list */ count?: number };

/** Opens the sheet and holds the page still behind it; closing it lets the page go again. */
export function openSheet(sheet: React.RefObject<HTMLDialogElement | null>) {
  sheet.current?.showModal();
  getLenis()?.stop();
}

/**
 * Phones: a filter's choices on a sheet that rises from the foot of the screen, each
 * with how many it holds. Choosing one applies it and closes the sheet.
 */
export function FilterSheet<K extends string>({ sheet, title, value, options, onPick }: { sheet: React.RefObject<HTMLDialogElement | null>; title: string; value: K; options: Choice<K>[]; onPick: (k: K) => void }) {
  const w = departmentPageWords[useSite().locale];
  const close = () => sheet.current?.close();
  return (
    <dialog className="dsheet" ref={sheet} aria-label={title} onClick={(e) => e.target === e.currentTarget && close()} onClose={() => getLenis()?.start()}>
      <div className="dsheet__in">
        <header className="dsheet__head">
          <h3>{title}</h3>
          <button type="button" aria-label={w.close} onClick={close}>
            <Icon name="close" size={22} />
          </button>
        </header>
        <ul data-lenis-prevent="">
          {options.map((o) => (
            <li key={o.key}>
              <button
                type="button"
                aria-pressed={value === o.key}
                onClick={() => {
                  close();
                  if (o.key !== value) onPick(o.key);
                }}
              >
                <span>{o.label}</span>
                {o.count !== undefined && <small>{o.count}</small>}
                <Icon name="check" size={20} />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
