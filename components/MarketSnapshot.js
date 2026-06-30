"use client";

import { useEffect, useState } from "react";

export default function MarketSnapshot() {
  const [cards, setCards] = useState(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch("/api/market", { cache: "no-store" });
        const data = await res.json();
        if (active && Array.isArray(data.snapshot)) setCards(data.snapshot);
      } catch {
        /* ignore */
      }
    };
    load();
    const id = setInterval(load, 30000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  if (!cards) {
    return (
      <div className="market-grid">
        {[...Array(5)].map((_, i) => (
          <div className="glass market-card" key={i}>
            <div className="m-label">—</div>
            <div className="m-sym">Loading…</div>
            <div className="m-price">—</div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="market-grid">
      {cards.map((m) => (
        <div className="glass market-card" key={m.sym}>
          <div className="m-label">{m.label}</div>
          <div className="m-sym">{m.sym}</div>
          <div className="m-price">{m.price}</div>
          <div className={`m-change ${m.up ? "up" : "down"}`}>
            {m.up ? "▲" : "▼"} {m.change}
          </div>
        </div>
      ))}
    </div>
  );
}
