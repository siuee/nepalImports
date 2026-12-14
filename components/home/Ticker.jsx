"use client";

import { usePulse } from "./usePulse";

export function Ticker() {
  const pulse = usePulse();
  const items = pulse?.ticker;
  const doubled = items?.length ? [...items, ...items] : null;

  return (
    <div className="ticker">
      <div className="ticker-meta" aria-live="polite">
        <span className="ticker-meta-label">Dated quotes</span>
        <span className="ticker-meta-src">
          Kalimati wholesale · NRB forex (Kathmandu date)
        </span>
      </div>
      <div className="ticker-inner">
        {!doubled ? (
          <span className="ticker-item ticker-loading">
            <span className="dot" />
            {pulse ? "Quotes unavailable · उपलब्ध छैन" : "Loading quotes…"}
          </span>
        ) : (
          doubled.map((i, idx) => (
            <span key={idx} className="ticker-item">
              <span className="dot" />
              <span className={`ticker-kind ticker-kind-${i.kind}`}>{i.kind}</span>
              <a href={i.sourceUrl}>{i.name} · {i.referenceDate}</a> — <span className="price">{i.price}</span>{" "}
              <span
                className={
                  i.up === null ? "flat" : i.up ? "up" : "down"
                }
              >
                {i.deltaLabel}
              </span>
            </span>
          ))
        )}
      </div>
    </div>
  );
}
