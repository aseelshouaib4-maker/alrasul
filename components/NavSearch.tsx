"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Hits } from "@/lib/search";
import { useSite } from "./SiteContext";
import { Icon } from "./icons";

/** How many of each kind show; doctors have a way to the rest. */
const MOST = 5;
const KINDS = ["doctors", "departments", "services"] as const;

/**
 * The bar's search. Typing brings doctors, departments and services in place
 * of the shortcuts, each a link to its page. Enter opens the first one, the
 * arrows move through them. The directory loads with the panel, not the page.
 */
export default function NavSearch({ follow, close }: { follow: (e: React.MouseEvent, to: string) => void; close: () => void }) {
  const { t, locale, href } = useSite();
  const n = t.nav;
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [find, setFind] = useState<((q: string) => Hits) | null>(null);

  useEffect(() => {
    input.current?.focus();
    let gone = false;
    import("@/lib/search").then(({ searchSite }) => !gone && setFind(() => (words: string) => searchSite(locale, words))).catch(() => {});
    return () => {
      gone = true;
    };
  }, [locale]);

  const hits = useMemo(() => (find && q.trim() ? find(q) : null), [find, q]);
  const groups = hits ? KINDS.filter((k) => hits[k].length > 0) : [];

  const links = () => [...root.current!.querySelectorAll<HTMLAnchorElement>(".nav__found a")];
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const all: HTMLElement[] = [input.current!, ...links()];
    if (all.length < 2) return;
    e.preventDefault();
    const at = all.indexOf(document.activeElement as HTMLElement);
    all[(at + (e.key === "ArrowDown" ? 1 : -1) + all.length) % all.length].focus();
  };

  return (
    <div ref={root} onKeyDown={onKey}>
      <form
        className="nav__search-form"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          links()[0]?.click();
        }}
      >
        <Icon name="search" size={20} />
        <input
          ref={input}
          type="search"
          name="q"
          autoComplete="off"
          enterKeyHint="search"
          placeholder={n.searchTitle}
          aria-label={n.searchTitle}
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        {/* On phones, where the bar has no search button to close it with. */}
        <button type="button" className="nav__search-close" aria-label={n.close} onClick={close}>
          <Icon name="close" size={18} />
        </button>
      </form>

      {!hits ? (
        <ul className="nav__search-quick">
          {n.searchQuick.map((l) => (
            <li key={l.label}>
              <a href={href(l.href)} onClick={(e) => follow(e, l.href)}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      ) : groups.length > 0 ? (
        <div className="nav__found">
          {groups.map((k, g) => (
            <section key={k}>
              <h2>{n.searchGroups[k]}</h2>
              <ul>
                {hits[k].slice(0, MOST).map((h, i) => (
                  <li key={h.href + h.label}>
                    <a href={href(h.href)} onClick={(e) => follow(e, h.href)} data-first={g + i === 0 ? "" : undefined}>
                      <strong>{h.label}</strong>
                      <small>{h.note}</small>
                    </a>
                  </li>
                ))}
              </ul>
              {k === "doctors" && hits[k].length > MOST && (
                <a className="tlink" href={href(`/departments?find=${encodeURIComponent(q.trim())}#find-doctor`)}>
                  {n.searchAll} ({hits[k].length})
                </a>
              )}
            </section>
          ))}
        </div>
      ) : (
        <p className="nav__none">
          {n.searchNone}
          <a className="tlink" href={href("/contact#message")} onClick={(e) => follow(e, "/contact#message")}>
            {n.searchContact}
          </a>
        </p>
      )}
      <p className="nav__status" role="status">
        {hits && (groups.length ? groups.map((k) => `${n.searchGroups[k]} ${hits[k].length}`).join(", ") : n.searchNone)}
      </p>
    </div>
  );
}
