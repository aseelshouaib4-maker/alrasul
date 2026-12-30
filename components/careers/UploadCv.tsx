"use client";

import { useRef, useState } from "react";
import { careersDictionaries } from "@/lib/careers";
import { useSite } from "../SiteContext";
import { Cta } from "../ui";
import { Icon } from "../icons";

const MAX = 5 * 1024 * 1024;
const okFile = (f: File) => /\.(pdf|docx?)$/i.test(f.name) && f.size <= MAX;

/**
 * The one way to apply: a button that opens the visitor's files. Once a CV is
 * chosen, its name stands in the button's place. The list keeps the files (Openings). NOT CONNECTED: the file stays
 * on the visitor's computer, so the words say "added", never "sent". Sending
 * belongs in `take`, with `job` (empty for an open application).
 */
export function UploadCv({ job = "", about, cv, setCv }: { job?: string; about?: string; cv?: File; setCv: (f?: File) => void }) {
  const { locale } = useSite();
  const t = careersDictionaries[locale].cv;
  const [wrong, setWrong] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const take = (f?: File) => {
    if (!f) return;
    const ok = okFile(f);
    setWrong(!ok);
    setCv(ok ? f : undefined);
  };

  return (
    <div className="ucv" data-job={job || undefined}>
      <input ref={file} type="file" accept=".pdf,.doc,.docx" hidden onChange={(e) => (take(e.target.files?.[0]), (e.target.value = ""))} />
      {cv ? (
        <p className="ucv__file">
          <Icon name="check" size={18} stroke={2} />
          <span role="status">
            <b>{t.added}</b>
            <bdi>{cv.name}</bdi>
          </span>
          <button type="button" className="tlink" onClick={() => setCv()}>
            {t.remove}
          </button>
        </p>
      ) : (
        <Cta type="button" size="sm" reveal="none" aria-label={about ? `${t.upload}: ${about}` : undefined} onClick={() => file.current?.click()}>
          {t.upload}
        </Cta>
      )}
      {!cv && wrong && (
        <p className="ucv__note" role="alert">
          {t.wrong}
        </p>
      )}
    </div>
  );
}
