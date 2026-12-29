"use client";

import { useEffect, useRef, useState } from "react";
import { EPISODE_IMAGES } from "@/lib/testImages";
import { SecHead } from "../../about/parts";
import { LogoMark, Photo } from "../../ui";
import { Player } from "../hub/Podcasts";
import { PlayMark, two } from "../hub/shared";
import { useListReveal, useMedia } from "../parts";
import "../hub/hub.css";
import "./archives.css";

/**
 * All episodes: a list, each opening its player under the title, with the show and where
 * to listen to it beside them. The address can name an episode (#ep-12), which then opens.
 * The apps are not links until the show has its addresses there.
 */
export function EpisodesArchive() {
  const m = useMedia();
  const p = m.podcasts;
  const s = p.show;
  const scope = useRef<HTMLElement>(null);
  const [at, setAt] = useState<number | null>(p.items[0].n);
  useListReveal(scope, "[data-item]", "eps");
  useEffect(() => {
    const go = () => {
      const n = Number(location.hash.match(/^#ep-(\d+)$/)?.[1]);
      if (p.items.some((ep) => ep.n === n)) setAt(n);
    };
    go();
    addEventListener("hashchange", go);
    return () => removeEventListener("hashchange", go);
  }, [p]);

  return (
    <div className="mh">
      <section className="sec ae" id="episodes" ref={scope}>
        <div>
          <SecHead index="01" label={p.episodes.eyebrow} lines={[p.episodes.lines.join(" ")]} />
          <ol>
            {p.items.map((ep) => {
              const on = ep.n === at;
              return (
                <li key={ep.n} id={`ep-${ep.n}`} className="mp__ep ae__ep" data-on={on}>
                  <div data-item="">
                    <button type="button" className="ae__row" aria-expanded={on} onClick={() => setAt(on ? null : ep.n)}>
                      <span className="mp__n" aria-label={`${p.ep} ${ep.n}`}>
                        {two(ep.n)}
                      </span>
                      <span className="ae__photo">
                        <Photo src={EPISODE_IMAGES[ep.n]} sizes="90px" />
                      </span>
                      <span className="mp__what">
                        <b>{ep.title}</b>
                        <span>{ep.guest}</span>
                      </span>
                      <span className="mp__min">
                        {ep.minutes} {m.common.min}
                        <PlayMark />
                      </span>
                    </button>
                    <div className="mp__fold" inert={!on}>
                      <div>
                        <Player ep={ep} live={on} />
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
        <aside className="ae__show">
          <div>
            <LogoMark height={34} />
            <h2>{s.name}</h2>
            <p>{s.text}</p>
            <h3>{s.listen}</h3>
            <ul>
              {s.apps.map((app) => (
                <li key={app}>{app}</li>
              ))}
            </ul>
          </div>
        </aside>
      </section>
    </div>
  );
}
