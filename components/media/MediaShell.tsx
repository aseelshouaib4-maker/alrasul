"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@/lib/content";
import type { Field, NewsCat, Series } from "@/lib/media";
import { MEDIA_IMAGES } from "@/lib/testImages";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import { BrandLabel, Cta } from "../ui";
import { Icon } from "../icons";
import { Curtain, PageBanner, SecHead, Title } from "../about/parts";
import { Pager, usePages } from "../pages";
import { Cover, EpisodeRow, FIELD_TONES, Filter, Marked, NewsCard, Press, SERIES_ICONS, pad, useFlipList, useListReveal, useDetailHref, useMedia, type MediaTab } from "./parts";
import { Films } from "./Films";
import { Reel } from "./Reel";
import { Advice, ArticleCards, LeadStories, NewsPanels, Player, Topics } from "./sections";

/* ===========================================================================
   Overview (/media): news, videos, articles, the blog, recent podcasts and
   health topics, each in a form of its own (sections.tsx).
   =========================================================================== */
function Overview() {
  const scope = useRef<HTMLDivElement>(null);
  useListReveal(scope, "[data-item]", "overview");
  return (
    <div ref={scope} className="md__part">
      <NewsPanels />
      <Videos index="02" id="videos" all />
      <ArticleCards />
      <Advice />
      <Player />
      <Topics />
    </div>
  );
}

/* ===========================================================================
   News (/media/news): the newest stories taking turns, then every story, filtered by
   what it is about, six at a time.
   =========================================================================== */
const NEWS_STEP = 6;

function NewsPage() {
  const m = useMedia();
  const n = m.news;
  const [cat, setCat] = useState<NewsCat | "all">("all");
  const [shown, setShown] = useState(NEWS_STEP);
  const list = useMemo(() => n.items.filter((it) => cat === "all" || it.cat === cat), [n, cat]);
  const grid = useRef<HTMLUListElement>(null);
  const pages = usePages(grid, list.length, 3, { about: cat, name: "news", whole: true });
  const visible = pages.paged ? list.slice(pages.start, pages.end) : list.slice(0, shown);
  const scope = useRef<HTMLDivElement>(null);
  const focusFrom = useRef<number | null>(null);
  const change = useFlipList(grid, `${cat}-${shown}`);
  useListReveal(scope, "[data-item]", `${cat}-${shown}-${pages.start}-${pages.paged}`);

  const cats = (["hospital", "heart", "community", "events"] as NewsCat[]).filter((c) => n.items.some((it) => it.cat === c));
  const options = [
    { key: "all" as const, label: m.common.all, n: n.items.length },
    ...cats.map((c) => ({ key: c, label: n.cats[c], n: n.items.filter((it) => it.cat === c).length })),
  ];

  const choose = (k: NewsCat | "all") => {
    if (k === cat) return;
    const keep = new Set(
      n.items
        .filter((it) => k === "all" || it.cat === k)
        .slice(0, NEWS_STEP)
        .map((it) => it.slug),
    );
    const leaving = Array.from(grid.current?.children ?? []).filter((li) => !keep.has((li as HTMLElement).dataset.slug!));
    change(() => {
      setCat(k);
      setShown(NEWS_STEP);
    }, leaving);
  };
  const more = () => {
    focusFrom.current = visible.length;
    change(() => setShown((s) => s + NEWS_STEP));
  };
  // After Load more, the focus moves to the first new story.
  useEffect(() => {
    const i = focusFrom.current;
    if (i === null) return;
    focusFrom.current = null;
    grid.current?.children[i]?.querySelector<HTMLAnchorElement>(".ncard__link")?.focus({ preventScroll: true });
  }, [shown]);

  return (
    <div ref={scope} className="md__part">
      <section className="sec mnews mnews--lead">
        <div className="nfeat" data-item="">
          <LeadStories />
        </div>
      </section>

      <section className="sec mnews" id="all">
        <div className="mnews__head">
          <div>
            <BrandLabel index="01">{n.eyebrow}</BrandLabel>
            <Title lines={n.lines} className="h2" />
          </div>
          <Filter label={n.filter} options={options} value={cat} onChange={choose} />
        </div>

        <p className="sr-only" aria-live="polite">
          {m.common.count(visible.length, list.length)}
        </p>
        <ul className="ngrid" ref={grid}>
          {visible.map((it) => (
            <li key={it.slug} data-slug={it.slug} data-flip-id={it.slug}>
              <div data-item="">
                <NewsCard item={it} />
              </div>
            </li>
          ))}
        </ul>
        {!list.length && <p className="mempty">{n.empty}</p>}
        <Pager of={pages} />
        {!pages.paged && visible.length < list.length && (
          <div className="mmore">
            <Cta type="button" size="sm" reveal="none" onClick={more}>
              {m.common.loadMore}
            </Cta>
          </div>
        )}
      </section>
    </div>
  );
}

/* ===========================================================================
   Scientific articles (/media/articles): search and fields over a list set
   in type, like a journal's contents page.
   =========================================================================== */
function ArticlesPage() {
  const m = useMedia();
  const a = m.articles;
  const detail = useDetailHref();
  const [field, setField] = useState<Field | "all">("all");
  const [query, setQuery] = useState("");
  const list = useRef<HTMLOListElement>(null);
  const scope = useRef<HTMLElement>(null);
  const q = query.trim().toLowerCase();
  const match = (it: (typeof a.items)[number], f: Field | "all", s: string) =>
    (f === "all" || it.field === f) && (!s || `${it.title} ${it.abstract} ${it.kind} ${it.by}`.toLowerCase().includes(s));
  const items = a.items.filter((it) => match(it, field, q));
  const pages = usePages(list, items.length, 3, { about: `${field}|${q}`, name: "articles", whole: true });
  const change = useFlipList(list, `${field}|${q}`);
  useListReveal(scope, "[data-item]", `${field}|${q}|${pages.start}|${pages.paged}`);

  const fields = (Object.keys(a.fields) as Field[]).filter((f) => a.items.some((it) => it.field === f));
  const options = [
    { key: "all" as const, label: m.common.all, n: a.items.filter((it) => match(it, "all", q)).length },
    ...fields.map((f) => ({ key: f, label: a.fields[f], n: a.items.filter((it) => match(it, f, q)).length })),
  ];
  const leavingFor = (f: Field | "all", s: string) => {
    const keep = new Set(a.items.filter((it) => match(it, f, s)).map((it) => it.slug));
    return Array.from(list.current?.children ?? []).filter((li) => !keep.has((li as HTMLElement).dataset.slug!));
  };

  const search = (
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
  );

  return (
    <section className="sec marts" id="all" ref={scope}>
      <SecHead index="01" label={a.eyebrow} lines={a.lines} lead={pages.paged ? undefined : a.lead}>
        {pages.paged && search}
      </SecHead>
      <div className="marts__tools" data-reveal="">
        {!pages.paged && search}
        <Filter label={a.filter} options={options} value={field} onChange={(f) => f !== field && change(() => setField(f), leavingFor(f, q))} />
        <Pager of={pages} />
      </div>

      <p className="marts__count" aria-live="polite">
        {m.common.count(items.length, a.items.length)}
      </p>
      <ol className="alist" ref={list}>
        {items.slice(pages.start, pages.end).map((it) => {
          const i = a.items.indexOf(it);
          return (
            <li key={it.slug} data-slug={it.slug} data-flip-id={it.slug}>
              <article className="arow" data-item="" data-tone={FIELD_TONES[it.field]}>
                <span className="arow__num" aria-hidden>
                  {pad(i + 1)}
                </span>
                <div className="arow__main">
                  <p className="arow__meta">
                    <span className="arow__field">{a.fields[it.field]}</span>
                    <span>{it.kind}</span>
                  </p>
                  <h3 className="arow__title">
                    <a href={detail("articles", it.slug)} className="arow__link">
                      <Marked text={it.title} query={query} />
                    </a>
                  </h3>
                  <p className="arow__abs">
                    <Marked text={it.abstract} query={query} />
                  </p>
                </div>
                <p className="arow__side">
                  <span>
                    {a.by} {it.by}
                  </span>
                  <span>{it.date}</span>
                  <span className="arow__time">
                    <Icon name="clock" size={15} />
                    {m.common.minRead(it.minutes)}
                  </span>
                </p>
              </article>
            </li>
          );
        })}
      </ol>
      {!items.length && <p className="mempty">{a.empty}</p>}
    </section>
  );
}

/** The videos section has two designs: true, four framed cards beside each other (Films.tsx); false, the earlier row that scrolls sideways (Reel.tsx). */
const FRAMED_VIDEOS: boolean = true;

type VideosProps = { index: string; id: string; all?: boolean; jump?: React.RefObject<((slug: string) => void) | null> };
const Videos = ({ all, jump, ...rest }: VideosProps) => (FRAMED_VIDEOS ? <Films {...rest} latest={all} play={jump} /> : <FilmRow {...rest} all={all} jump={jump} />);

/** The films in their row, series by series, so the films of one stand together. */
function FilmRow({ index, id, all, jump }: VideosProps) {
  const v = useMedia().videos;
  const { locale } = useSite();
  const items = useMemo(() => (Object.keys(v.series) as Series[]).flatMap((s) => v.items.filter((it) => it.series === s)), [v]);
  return (
    <section className="sec mreel" id={id}>
      <SecHead index={index} label={v.room.eyebrow} lines={v.room.lines}>
        {all && (
          <a className="tlink mall" href={`/${locale}/media/videos`} data-reveal="">
            {v.all}
          </a>
        )}
      </SecHead>
      <Reel items={items} jump={jump} />
    </section>
  );
}

/* ===========================================================================
   Videos (/media/videos): the films, and the three series, each of which
   leads to its own first film.
   =========================================================================== */
function VideosPage() {
  const m = useMedia();
  const v = m.videos;
  const { scrollTo } = useSite();
  const all = Object.keys(v.series) as Series[];
  const jump = useRef<((slug: string) => void) | null>(null);
  const pick = (s: Series) => {
    jump.current?.(v.items.find((it) => it.series === s)!.slug);
    if (FRAMED_VIDEOS) return; // it opens the film itself
    const row = document.querySelector(".reel")!.getBoundingClientRect();
    scrollTo(row.top + window.scrollY - Math.max(90, (window.innerHeight - row.height) / 2)); // the whole row in view
  };

  return (
    <>
      <Videos index="01" id="room" jump={jump} />

      <section className="sec mser" id="series">
        <SecHead index="02" label={v.seriesHead.eyebrow} lines={v.seriesHead.lines} />
        <ul className="mser__grid">
          {all.map((s) => {
            const n = v.items.filter((it) => it.series === s).length;
            return (
              <li key={s} data-reveal="">
                <article className="scard">
                  <span className="scard__icon" aria-hidden>
                    <Icon name={SERIES_ICONS[s]} size={30} />
                  </span>
                  <p className="scard__count">
                    <span className="scard__n">{pad(n)}</span> {v.films}
                  </p>
                  <h3 className="scard__name">{v.series[s].name}</h3>
                  <p className="scard__text">{v.series[s].text}</p>
                  <button type="button" className="tlink scard__go" aria-label={`${v.watchSeries}: ${v.series[s].name}`} onClick={() => pick(s)}>
                    {v.watchSeries}
                  </button>
                </article>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}

/* ===========================================================================
   Podcasts (/media/podcasts): the show, then its latest episodes.
   =========================================================================== */
function PodcastsPage() {
  const m = useMedia();
  const p = m.podcasts;
  const s = p.show;
  const scope = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const pages = usePages(list, p.items.length, 3, { whole: true });
  useListReveal(scope, "[data-item]", `eps-${pages.start}-${pages.paged}`);
  // Sent here for one episode ("#ep-9"): the page it stands on.
  const { paged, show } = pages;
  useEffect(() => {
    const i = p.items.findIndex((ep) => `#ep-${ep.n}` === location.hash);
    if (paged && i > 0) show(Math.floor(i / 3));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paged]);

  return (
    <>
      <section className="sec mshow" id="show">
        <div className="mshow__grid">
          <div className="mshow__cover" data-reveal="start">
            <Cover name={s.name} />
          </div>
          <div className="mshow__body">
            <BrandLabel index="01">{s.eyebrow}</BrandLabel>
            <Title lines={s.lines} className="h2" />
            <p className="mshow__text" data-reveal="">
              {s.text}
            </p>
            <dl className="mshow__facts">
              {s.facts.map((f) => (
                <div key={f.label} data-reveal="">
                  <dt className="sr-only">{f.label}</dt>
                  <dd>
                    <span className="mshow__fig" data-count="" data-to={f.value}>
                      {f.value}
                    </span>
                    <span className="mshow__lab">{f.label}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mshow__listen" data-reveal="">
              <span>{s.listen}</span>
              {s.apps.map((app) => (
                <a key={app} className="tlink" href="#">
                  {app}
                </a>
              ))}
            </p>
          </div>
        </div>
      </section>

      <section className="sec meps" id="episodes" ref={scope}>
        <SecHead index="02" label={p.episodes.eyebrow} lines={p.episodes.lines}>
          <Pager of={pages} />
        </SecHead>
        <ol className="eps" ref={list}>
          {p.items.slice(pages.start, pages.end).map((ep) => (
            <li key={ep.n} id={`ep-${ep.n}`} data-item="">
              <EpisodeRow ep={ep} />
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

/* ===========================================================================
   The page: banner, the page's own sections, the press office.
   =========================================================================== */
const PRESS_INDEX: Record<MediaTab, string> = { overview: "07", news: "02", articles: "02", videos: "03", podcasts: "03" };

function Body({ page }: { page: MediaTab }) {
  const root = useRef<HTMLElement>(null);
  const { ready, locale } = useSite();
  const m = useMedia();
  useReveals(root, ready);
  const banner = page === "overview" ? m.hub.banner : m[page].banner;
  const crumb = page === "overview" ? m.title : m.tabs[page].label;

  return (
    <>
      <main ref={root} className="ab md" id="top" data-page={page}>
        <PageBanner
          crumb={crumb}
          title={banner.title}
          lead={banner.lead}
          image={MEDIA_IMAGES.banner[page]}
          parent={page === "overview" ? undefined : { label: m.title, href: `/${locale}/media` }}
        />
        {page === "overview" && <Overview />}
        {page === "news" && <NewsPage />}
        {page === "articles" && <ArticlesPage />}
        {page === "videos" && <VideosPage />}
        {page === "podcasts" && <PodcastsPage />}
        <Press index={PRESS_INDEX[page]} />
      </main>
      <Footer />
    </>
  );
}

/** The Media pages (site map: Media): the overview, and News, Scientific articles, Videos and Podcasts. */
export default function MediaShell({ locale, page }: { locale: Locale; page: MediaTab }) {
  return (
    <SiteProvider locale={locale}>
      <Curtain />
      <Header current="/media" />
      <Body page={page} />
    </SiteProvider>
  );
}
