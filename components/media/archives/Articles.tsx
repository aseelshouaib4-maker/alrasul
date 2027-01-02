"use client";

import { useEffect, useRef, useState } from "react";
import type { Field } from "@/lib/media";
import { ARTICLE_PHOTOS } from "@/lib/testImages";
import { SecHead } from "../../about/parts";
import { Icon } from "../../icons";
import { Cta, LogoMark, Photo } from "../../ui";
import { Meta } from "../hub/shared";
import { Filter, Marked, useDetailHref, useFlipList, useListReveal, useMedia } from "../parts";
import "../hub/hub.css";
import "./archives.css";

const STEP = 8;

/** All articles: papers on light blue, four to a row, eight at a time, found by field or by a word. The one pointed at tilts out of its pile. */
export function ArticlesArchive() {
  const m = useMedia();
  const a = m.articles;
  const detail = useDetailHref();
  const [field, setField] = useState<Field | "all">("all");
  const [query, setQuery] = useState("");
  const scope = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [shown, setShown] = useState(STEP);
  const focusFrom = useRef<number | null>(null);
  const q = query.trim().toLowerCase();
  const change = useFlipList(list, `${field}|${q}|${shown}`);
  useListReveal(scope, "[data-item]", `${field}|${q}|${shown}`);

  const of = (f: Field | "all") => a.items.filter((it) => (f === "all" || it.field === f) && (!q || `${it.title} ${it.abstract} ${it.kind} ${it.by}`.toLowerCase().includes(q)));
  const found = of(field);
  const items = found.slice(0, shown);
  const fields = ["all" as const, ...(Object.keys(a.fields) as Field[]).filter((f) => a.items.some((it) => it.field === f))];
  const choose = (f: Field | "all") => {
    if (f === field) return;
    const keep = new Set(of(f).slice(0, STEP).map((it) => it.slug));
    const leaving = Array.from(list.current?.children ?? []).filter((li) => !keep.has((li as HTMLElement).dataset.slug!));
    change(() => {
      setField(f);
      setShown(STEP);
    }, leaving);
  };
  // After Load more, the focus moves to the first new article.
  useEffect(() => {
    const i = focusFrom.current;
    if (i === null) return;
    focusFrom.current = null;
    list.current?.children[i]?.querySelector("a")?.focus({ preventScroll: true });
  }, [shown]);

  return (
    <div className="mh">
      <section className="sec aa" id="all" ref={scope}>
        <SecHead index="01" label={a.eyebrow} lines={[a.lines.join(" ")]}>
          <label className="msearch">
            <span className="sr-only">{a.search}</span>
            <Icon name="search" size={20} />
            <input
              type="search"
              value={query}
              placeholder={a.searchPh}
              onChange={(e) => {
                const v = e.target.value;
                change(() => setQuery(v));
              }}
            />
            {query && (
              <button type="button" className="msearch__clear" aria-label={a.clear} onClick={() => change(() => setQuery(""))}>
                <Icon name="close" size={18} />
              </button>
            )}
          </label>
        </SecHead>
        <Filter label={a.filter} options={fields.map((f) => ({ key: f, label: f === "all" ? m.common.all : a.fields[f], count: of(f).length }))} value={field} onChange={choose} />
        <p className="sr-only" aria-live="polite">
          {m.common.count(items.length, found.length)}
        </p>
        <ul className="aa__grid" ref={list}>
          {items.map((it) => (
            <li key={it.slug} data-slug={it.slug} data-flip-id={it.slug}>
              <a className="aa__paper" href={detail("articles", it.slug)} data-item="">
                <span className="aa__under" />
                <span className="aa__sheet">
                  <span className="mr__top">
                    <LogoMark height={24} />
                    <span>{it.date}</span>
                  </span>
                  <span className="aa__kind">{it.kind}</span>
                  <h3>
                    <Marked text={it.title} query={query} />
                  </h3>
                  <Meta className="aa__meta" items={[a.fields[it.field], m.common.minRead(it.minutes)]} />
                  <span className="aa__strip">
                    <Photo src={ARTICLE_PHOTOS[it.slug]} sizes="(max-width: 899px) 100vw, 22vw" />
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        {!found.length && <p className="aa__none">{a.empty}</p>}
        {items.length < found.length && (
          <Cta
            type="button"
            reveal="none"
            className="ar__more"
            onClick={() => {
              focusFrom.current = items.length;
              change(() => setShown((n) => n + STEP));
            }}
          >
            {m.common.loadMore}
          </Cta>
        )}
      </section>
    </div>
  );
}
