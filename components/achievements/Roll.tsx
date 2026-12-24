/**
 * A figure whose digits roll to their new value, like a counter; a sign beside them (98%) stands still. Western
 * digits in both languages, as everywhere on the site. The rolling strips are
 * hidden from screen readers, which get the plain number.
 */
export function Roll({ value, className }: { value: number | string; className?: string }) {
  const digits = [...String(value)];
  return (
    <span className={`roll ${className ?? ""}`} dir="ltr">
      <span className="sr-only">{value}</span>
      {digits.map((d, i) =>
        /\D/.test(d) ? (
          <span key={digits.length - i} aria-hidden>
            {d}
          </span>
        ) : (
          // keyed from the right, so the units stay the units when the number gets shorter
          <span className="roll__d" key={digits.length - i} aria-hidden>
            <span className="roll__strip" style={{ "--v": d } as React.CSSProperties}>
              {Array.from({ length: 10 }, (_, n) => (
                <span key={n}>{n}</span>
              ))}
            </span>
          </span>
        ),
      )}
    </span>
  );
}
