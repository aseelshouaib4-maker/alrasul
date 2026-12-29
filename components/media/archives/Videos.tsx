"use client";

import { useRef, useState } from "react";
import type { Series } from "@/lib/media";
import { VIDEO_STILLS } from "@/lib/testImages";
import { SecHead } from "../../about/parts";
import { Photo } from "../../ui";
import { FilmScreen } from "../FilmScreen";
import { PlayMark } from "../hub/shared";
import { Filter, useFlipList, useListReveal, useMedia } from "../parts";
import "../hub/hub.css";
import "./archives.css";

/** All videos: the newest one large, the rest in a grid beside and under it, filtered by series. Each opens the player. */
export function VideosArchive() {
  const m = useMedia();
  const v = m.videos;
  const [series, setSeries] = useState<Series | "all">("all");
  const [open, setOpen] = useState<number | null>(null);
  const scope = useRef<HTMLElement>(null);
  const grid = useRef<HTMLUListElement>(null);
  const change = useFlipList(grid, series);
  useListReveal(scope, "[data-item]", series);

  const of = (s: Series | "all") => v.items.filter((it) => s === "all" || it.series === s);
  const items = of(series);
  const options = [{ key: "all" as const, label: m.common.all }, ...(Object.keys(v.series) as Series[]).map((s) => ({ key: s, label: v.series[s].name }))];
  const choose = (s: Series | "all") => {
    if (s === series) return;
    const keep = new Set(of(s).map((it) => it.slug));
    change(() => setSeries(s), Array.from(grid.current?.children ?? []).filter((li) => !keep.has((li as HTMLElement).dataset.slug!)));
  };

  return (
    <div className="mh">
      <section className="sec av" id="all" ref={scope}>
        <SecHead index="01" label={v.room.eyebrow} lines={[v.room.lines.join(" ")]}>
          <Filter label={v.seriesHead.eyebrow} options={options} value={series} onChange={choose} />
        </SecHead>
        <ul className="av__grid" data-n={Math.min(items.length, 5)} ref={grid}>
          {items.map((it, i) => (
            <li key={it.slug} data-slug={it.slug} data-flip-id={it.slug}>
              <button type="button" className="av__card" data-item="" onClick={() => setOpen(i)} aria-label={`${v.play}: ${it.title}`}>
                <Photo src={VIDEO_STILLS[it.slug]} sizes={i ? "(max-width: 899px) 100vw, 28vw" : "(max-width: 899px) 100vw, 40vw"} />
                <bdi>{it.length}</bdi>
                <span className="av__words">
                  <span className="av__play">
                    <PlayMark />
                  </span>
                  <span>
                    <span>{v.series[it.series].name}</span>
                    <b>{it.title}</b>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      {open !== null && <FilmScreen items={items} at={open} card={(i) => grid.current!.querySelectorAll<HTMLElement>(".av__card")[i]} onTurn={setOpen} onClose={() => setOpen(null)} />}
    </div>
  );
}
