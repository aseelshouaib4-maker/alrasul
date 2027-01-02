"use client";

import { useEffect, useRef, useState } from "react";
import type { NewsCat } from "@/lib/media";
import { MEDIA_IMAGES } from "@/lib/testImages";
import { SecHead } from "../../about/parts";
import { Cta, Photo } from "../../ui";
import { Meta } from "../hub/shared";
import { Filter, useDetailHref, useFlipList, useListReveal, useMedia } from "../parts";
import "../hub/hub.css";
import "./archives.css";

const STEP = 6;
const CATS: NewsCat[] = ["hospital", "heart", "community", "events"];

/** All news: a grid of cards, newest first, filtered by what they are about, six at a time. */
export function NewsArchive() {
  const m = useMedia();
  const n = m.news;
  const detail = useDetailHref();
  const [cat, setCat] = useState<NewsCat | "all">("all");
  const [shown, setShown] = useState(STEP);
  const scope = useRef<HTMLElement>(null);
  const grid = useRef<HTMLUListElement>(null);
  const focusFrom = useRef<number | null>(null);
  const change = useFlipList(grid, `${cat}-${shown}`);
  useListReveal(scope, "[data-item]", `${cat}-${shown}`);

  const of = (k: NewsCat | "all") => n.items.filter((it) => k === "all" || it.cat === k);
  const list = of(cat);
  const visible = list.slice(0, shown);
  const options = [{ key: "all" as const, label: m.common.all, count: n.items.length }, ...CATS.filter((c) => of(c).length).map((c) => ({ key: c, label: n.cats[c], count: of(c).length }))];
  const choose = (k: NewsCat | "all") => {
    if (k === cat) return;
    const keep = new Set(of(k).slice(0, STEP).map((it) => it.slug));
    const leaving = Array.from(grid.current?.children ?? []).filter((li) => !keep.has((li as HTMLElement).dataset.slug!));
    change(() => {
      setCat(k);
      setShown(STEP);
    }, leaving);
  };
  // After Load more, the focus moves to the first new story.
  useEffect(() => {
    const i = focusFrom.current;
    if (i === null) return;
    focusFrom.current = null;
    grid.current?.children[i]?.querySelector("a")?.focus({ preventScroll: true });
  }, [shown]);

  return (
    <div className="mh">
      <section className="sec an" id="all" ref={scope}>
        <SecHead index="01" label={n.eyebrow} lines={[n.lines.join(" ")]}>
          <Filter label={n.filter} options={options} value={cat} onChange={choose} />
        </SecHead>
        <p className="sr-only" aria-live="polite">
          {m.common.count(visible.length, list.length)}
        </p>
        <ul className="an__grid" ref={grid}>
          {visible.map((it) => (
            <li key={it.slug} data-slug={it.slug} data-flip-id={it.slug}>
              <a href={detail("news", it.slug)} data-item="">
                <span className="an__photo">
                  <Photo src={MEDIA_IMAGES.news[it.slug]} sizes="(max-width: 899px) 100vw, 30vw" />
                </span>
                <Meta items={[n.cats[it.cat], it.date]} />
                <span className="an__title">
                  <i aria-hidden />
                  <h3>
                    <span className="mh-line">{it.title}</span>
                  </h3>
                </span>
              </a>
            </li>
          ))}
        </ul>
        {visible.length < list.length && (
          <Cta
            type="button"
            reveal="none"
            className="ar__more"
            onClick={() => {
              focusFrom.current = visible.length;
              change(() => setShown((s) => s + STEP));
            }}
          >
            {m.common.loadMore}
          </Cta>
        )}
      </section>
    </div>
  );
}
