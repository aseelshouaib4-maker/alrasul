"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/content";
import { EMPTY, type Profile } from "@/lib/portal";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import { Curtain } from "../about/parts";
import { Login, type Entry } from "./Login";
import { Dashboard } from "./Dashboard";

const KEY = "portal-in";
/** PLACEHOLDER: a new patient's answers, kept in this tab only until accounts are real. */
const MINE = "portal-me";
const saved = (): Profile | null => {
  try {
    const v = sessionStorage.getItem(MINE);
    return v ? { ...EMPTY, ...JSON.parse(v) } : null;
  } catch {
    return null;
  }
};
/** The email typed is the one the new patient gave; a file opened through Google has none. */
const same = (me: Profile, who: string) => (who === "google" ? !me.email : who.trim().toLowerCase() === me.email.toLowerCase());

function Body() {
  const root = useRef<HTMLElement>(null);
  const { ready, scrollTo } = useSite();
  // Logged in or not. It lasts for the tab's session, so a reload keeps the file open.
  const [inside, setInside] = useState(false);
  // Whose file: the new patient's own, or (null) the sample.
  const [me, setMe] = useState<Profile | null>(null);
  useReveals(root, ready);
  useEffect(() => {
    const k = sessionStorage.getItem(KEY);
    if (!k) return;
    setMe(k === "me" ? saved() : null);
    setInside(true);
  }, []);
  const enter = (e: Entry) => {
    let mine: Profile | null;
    if ("profile" in e) {
      mine = e.profile;
      sessionStorage.setItem(MINE, JSON.stringify(mine));
    } else {
      const s = saved();
      mine = s && same(s, e.who) ? s : null;
    }
    sessionStorage.setItem(KEY, mine ? "me" : "1");
    setMe(mine);
    setInside(true);
    scrollTo(0, { immediate: true });
  };
  const leave = () => {
    sessionStorage.removeItem(KEY);
    setInside(false);
    scrollTo(0, { immediate: true });
  };

  return (
    <main ref={root} className="ab md pt" id="top">
      {inside ? <Dashboard me={me} onOut={leave} /> : <Login onIn={enter} />}
    </main>
  );
}

/**
 * The Patient portal. Logged out: the log-in, with account help inside it.
 * Logged in: the dashboard in its place, in the same look.
 * A place of its own (the client's choice): no site bar and no footer, only a
 * way back to the website. It opens on the log-in itself, not on a banner.
 */
export default function PortalShell({ locale }: { locale: Locale }) {
  return (
    <SiteProvider locale={locale}>
      <Curtain />
      <Body />
    </SiteProvider>
  );
}
