"use client";

import { useState } from "react";
import { portalDictionaries } from "@/lib/portal";
import { useSite } from "../SiteContext";
import { Icon } from "../icons";

/** The dashboard's settings: text reminders, results by email, larger text, language. */
const usePortal = () => portalDictionaries[useSite().locale].inside;

function Switch({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <button type="button" className="sw1" role="switch" aria-checked={on} onClick={() => set(!on)}>
      <span>{label}</span>
      <span className="sw1__box" aria-hidden>
        <span>{on && <Icon name="check" size={16} stroke={2} />}</span>
      </span>
    </button>
  );
}

export function Settings({ large, setLarge }: { large: boolean; setLarge: (v: boolean) => void }) {
  const t = usePortal().settings;
  const [sms, setSms] = useState(true);
  const [email, setEmail] = useState(false);
  return (
    <div className="sets">
      <Switch label={t.sms} on={sms} set={setSms} />
      <Switch label={t.email} on={email} set={setEmail} />
      <Switch label={t.large} on={large} set={setLarge} />
      <p className="sets__row">
        <span>{t.language}</span>
        <a className="tlink" href={`/${t.otherLang}/portal`} lang={t.otherLang}>
          {t.other}
        </a>
      </p>
    </div>
  );
}
