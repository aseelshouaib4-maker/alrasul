"use client";

import { useRef, useState } from "react";
import { useSite } from "../SiteContext";
import { DatePicker } from "../Pickers";
import { Icon } from "../icons";
import { Cta } from "../ui";

/**
 * The homepage's booking form (Booking.tsx) for one doctor: the department and
 * the doctor are known here, so it asks only for the day and a phone number.
 */
export function Visit() {
  const { t, locale } = useSite();
  const b = t.hero.booking;
  const [date, setDate] = useState("");
  const [missing, setMissing] = useState(false);
  const [sent, setSent] = useState(false);
  const day = useRef<HTMLButtonElement>(null);

  return (
    <form
      className="hv bw"
      id="book"
      aria-labelledby="visit"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!date) {
          setMissing(true);
          day.current?.focus();
        } else if (e.currentTarget.reportValidity()) setSent(true);
      }}
    >
      <div className="hv__who">
        <h2 id="visit">{b.title}</h2>
        <p role={missing || sent ? "status" : undefined} data-error={missing || undefined}>
          {missing ? b.dateRequired : sent ? b.sent : b.sub}
        </p>
      </div>
      {sent ? (
        <button
          type="button"
          className="tlink"
          onClick={() => {
            setSent(false);
            setDate("");
          }}
        >
          {b.again}
        </button>
      ) : (
        <>
          <DatePicker
            name="date"
            label={b.date}
            placeholder={b.datePh}
            value={date}
            locale={locale === "ar" ? "ar-LB-u-nu-latn" : "en-GB"}
            prevLabel={b.prevMonth}
            nextLabel={b.nextMonth}
            invalid={missing}
            triggerRef={day}
            onChange={(v) => {
              setDate(v);
              setMissing(false);
            }}
          />
          <label className="bw__field bw__field--input">
            <span className="bw__label">
              <Icon name="phone" size={14} />
              {b.phone}
            </span>
            <input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder={b.phonePh} required dir="ltr" />
          </label>
          <Cta type="submit" reveal="none" className="bw__submit">
            {b.submit}
          </Cta>
        </>
      )}
    </form>
  );
}
