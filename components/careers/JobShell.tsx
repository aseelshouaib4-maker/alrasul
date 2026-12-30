"use client";

import { useEffect, useRef } from "react";
import type { Locale } from "@/lib/content";
import { careersDictionaries, vacancies } from "@/lib/careers";
import { POSTS } from "@/lib/careersPosts";
import { CAREERS_BANNER } from "@/lib/testImages";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import LetsConnect from "../LetsConnect";
import { PageBanner } from "../about/parts";
import { Cta } from "../ui";

function Body({ slug }: { slug: string }) {
  const { locale, ready, setReady } = useSite();
  const root = useRef<HTMLElement>(null);
  const c = careersDictionaries[locale];
  const t = c.jobs;
  const job = vacancies(locale).find((x) => x.slug === slug)!;
  const post = POSTS[slug][locale];
  useEffect(() => setReady(true), [setReady]);
  useReveals(root, ready);

  const facts = [
    [t.facts.dept, job.dept],
    [t.facts.type, job.part ? t.part : t.full],
    [t.facts.hours, job.hours],
    [t.facts.place, t.place],
  ];
  const apply = (
    <Cta href={`/${locale}/careers/apply/${slug}`} reveal="none">
      {t.apply}
    </Cta>
  );

  return (
    <>
      <main ref={root} className="ab cr" id="top">
        <PageBanner crumb={job.title} image={CAREERS_BANNER} parent={{ label: c.title, href: `/${locale}/careers` }} />
        <section className="jp">
          <aside>
            <dl>
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
              <div>
                <dt>{t.facts.posted}</dt>
                <dd>
                  <time dateTime={job.posted}>{job.date}</time>
                </dd>
              </div>
            </dl>
            {apply}
          </aside>
          <div className="jp__text">
            <h2>{t.about}</h2>
            <p>{post.about}</p>
            <h2>{t.duties}</h2>
            <ul>
              {post.duties.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <h2>{t.asks}</h2>
            <ul>
              {post.asks.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <div className="jp__end">
              {apply}
              <a className="tlink" href={`/${locale}/careers#vacancies`}>
                {t.all}
              </a>
            </div>
          </div>
        </section>
        <LetsConnect />
      </main>
      <Footer />
    </>
  );
}

/** One job's own page: a plain posting, as on any job board (Bayan, 2026-12-30). "Apply" opens the application with this job chosen. */
export default function JobShell({ locale, slug }: { locale: Locale; slug: string }) {
  return (
    <SiteProvider locale={locale}>
      <Header current="/careers" />
      <Body slug={slug} />
    </SiteProvider>
  );
}
