import { NextResponse } from "next/server";

// Cache the upstream calls for 30s to stay within free-tier rate limits.
export const revalidate = 30;

// Fallback values used if an upstream provider is unavailable, so the UI
// always renders something sensible.
const FALLBACK = {
  "BTC/USD": { price: 68240, change: 2.4 },
  "ETH/USD": { price: 3412, change: 1.1 },
  "EUR/USD": { price: 1.0823, change: -0.12 },
  "GBP/USD": { price: 1.2715, change: -0.2 },
  "XAU/USD": { price: 2381.5, change: 0.8 },
  AAPL: { price: 212.4, change: 1.1 },
  NASDAQ: { price: 19820, change: -0.3 },
  TSLA: { price: 244.1, change: 1.4 },
};

const fmt = (n) =>
  n >= 1000
    ? n.toLocaleString("en-US", { maximumFractionDigits: 0 })
    : n.toLocaleString("en-US", { maximumFractionDigits: 4 });

const pct = (n) => `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`;

async function getCrypto() {
  try {
    const res = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd&include_24hr_change=true",
      { next: { revalidate: 30 } }
    );
    if (!res.ok) throw new Error("coingecko");
    const d = await res.json();
    return {
      "BTC/USD": { price: d.bitcoin.usd, change: d.bitcoin.usd_24h_change },
      "ETH/USD": { price: d.ethereum.usd, change: d.ethereum.usd_24h_change },
    };
  } catch {
    return null;
  }
}

// Live equities, index, and gold via Yahoo Finance's keyless chart endpoint.
async function getYahoo() {
  const map = {
    "XAU/USD": "GC=F", // COMEX gold futures
    AAPL: "AAPL",
    TSLA: "TSLA",
    NASDAQ: "%5EIXIC", // ^IXIC
  };
  try {
    const entries = await Promise.all(
      Object.entries(map).map(async ([sym, yf]) => {
        try {
          const res = await fetch(
            `https://query1.finance.yahoo.com/v8/finance/chart/${yf}?interval=1d&range=1d`,
            {
              headers: { "User-Agent": "Mozilla/5.0" },
              next: { revalidate: 30 },
            }
          );
          if (!res.ok) throw new Error("yahoo");
          const j = await res.json();
          const meta = j.chart?.result?.[0]?.meta;
          if (!meta?.regularMarketPrice) throw new Error("no price");
          const price = meta.regularMarketPrice;
          const prev = meta.chartPreviousClose || meta.previousClose || price;
          return [sym, { price, change: ((price - prev) / prev) * 100 }];
        } catch {
          return [sym, null];
        }
      })
    );
    const out = {};
    for (const [sym, val] of entries) if (val) out[sym] = val;
    return Object.keys(out).length ? out : null;
  } catch {
    return null;
  }
}

async function getForex() {
  try {
    const yesterday = new Date(Date.now() - 86400000)
      .toISOString()
      .slice(0, 10);
    const [latestRes, prevRes] = await Promise.all([
      fetch("https://api.frankfurter.app/latest?from=USD&to=EUR,GBP", {
        next: { revalidate: 30 },
      }),
      fetch(`https://api.frankfurter.app/${yesterday}?from=USD&to=EUR,GBP`, {
        next: { revalidate: 3600 },
      }),
    ]);
    if (!latestRes.ok) throw new Error("frankfurter");
    const latest = await latestRes.json();
    const prev = prevRes.ok ? await prevRes.json() : null;

    const eur = 1 / latest.rates.EUR;
    const gbp = 1 / latest.rates.GBP;
    const eurPrev = prev ? 1 / prev.rates.EUR : eur;
    const gbpPrev = prev ? 1 / prev.rates.GBP : gbp;

    return {
      "EUR/USD": { price: eur, change: ((eur - eurPrev) / eurPrev) * 100 },
      "GBP/USD": { price: gbp, change: ((gbp - gbpPrev) / gbpPrev) * 100 },
    };
  } catch {
    return null;
  }
}

export async function GET() {
  const [crypto, forex, yahoo] = await Promise.all([
    getCrypto(),
    getForex(),
    getYahoo(),
  ]);

  const merged = {
    ...FALLBACK,
    ...(crypto || {}),
    ...(forex || {}),
    ...(yahoo || {}),
  };

  const make = (sym, label) => {
    const m = merged[sym];
    return {
      label,
      sym,
      price: fmt(m.price),
      change: pct(m.change),
      up: m.change >= 0,
    };
  };

  // Snapshot grid (home page) — one card per asset class.
  const snapshot = [
    make("BTC/USD", "Crypto"),
    make("EUR/USD", "Forex"),
    make("XAU/USD", "Commodities"),
    make("AAPL", "Stocks"),
    make("NASDAQ", "Indices"),
  ];

  // Ticker tape — wider set of symbols.
  const tickerSyms = [
    "BTC/USD",
    "ETH/USD",
    "EUR/USD",
    "XAU/USD",
    "AAPL",
    "NASDAQ",
    "GBP/USD",
    "TSLA",
  ];
  const ticker = tickerSyms.map((sym) => {
    const m = merged[sym];
    return { sym, price: fmt(m.price), up: m.change >= 0 };
  });

  return NextResponse.json({ snapshot, ticker, updated: Date.now() });
}
