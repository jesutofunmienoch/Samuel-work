import { YOUTUBE_CHANNEL_ID } from "@/lib/config";

function decodeXml(s) {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function formatViews(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "k";
  return String(n);
}

// Fetch the channel's latest uploads from its public RSS feed (no API key).
// Returns [] on failure so callers can render an empty state.
export async function getChannelVideos(limit = 12) {
  try {
    const res = await fetch(
      `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`,
      { next: { revalidate: 600 } }
    );
    if (!res.ok) throw new Error("feed");
    const xml = await res.text();

    const entries = xml.split("<entry>").slice(1);
    const videos = entries.map((e) => {
      const pick = (tag) => {
        const m = e.match(new RegExp(`<${tag}>([^<]*)</${tag}>`));
        return m ? decodeXml(m[1]) : null;
      };
      const id = pick("yt:videoId");
      const views = e.match(/views="(\d+)"/)?.[1] || null;
      return {
        id,
        title: pick("title"),
        url: `https://www.youtube.com/watch?v=${id}`,
        thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        published: pick("published"),
        views: views ? formatViews(Number(views)) : null,
        tier: "FREE",
      };
    });
    return limit ? videos.slice(0, limit) : videos;
  } catch {
    return [];
  }
}
