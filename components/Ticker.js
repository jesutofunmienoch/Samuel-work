"use client";

import { useEffect, useState } from "react";

// Live ticker tape — fetches from /api/market (real crypto prices via CoinGecko).
export default function Ticker() {
  const [feed, setFeed] = useState([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch("/api/market", { cache: "no-store" });
        const data = await res.json();
        if (active && Array.isArray(data.ticker)) setFeed(data.ticker);
      } catch {
        /* keep last known feed */
      }
    };
    load();
    const id = setInterval(load, 30000); // refresh every 30s
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  const items = feed.length ? feed : null;

  const build = (keyPrefix) =>
    (items || []).map((t, i) => (
      <span className="ticker-item" key={`${keyPrefix}-${i}`}>
        <span className="sym">{t.sym}</span>
        <span className={t.up ? "up" : "down"}>
          {t.up ? "▲" : "▼"} {t.price}
        </span>
      </span>
    ));

  return (
    <div className="ticker">
      <div className="ticker-track">
        {items ? (
          <>
            {build("a")}
            {build("b")}
          </>
        ) : (
          <span className="ticker-item">
            <span className="sym">Loading live market data…</span>
          </span>
        )}
      </div>
    </div>
  );
}
