"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/Toast";

// Pull the 11-char video id out of any common YouTube URL form.
function youTubeId(url) {
  if (!url) return null;
  const m = url.match(
    /(?:youtu\.be\/|v=|\/embed\/|\/shorts\/)([A-Za-z0-9_-]{11})/
  );
  return m ? m[1] : null;
}

/**
 * Renders a list of videos sourced from the YouTube channel feed (or saved rows).
 * Each video: { id (youtube id), title, url, thumbnail, views, tier }
 *
 * @param savable   show the save toggle (requires a logged-in user)
 * @param savedIds  array of youtube ids the user has already saved
 */
export default function VideoGrid({
  videos = [],
  className = "grid-4",
  savable = false,
  savedIds = [],
  emptyText = "No videos yet.",
}) {
  const { showToast } = useToast();
  const router = useRouter();
  const [saved, setSaved] = useState(() => new Set(savedIds));
  const [busy, setBusy] = useState(null);

  // Normalize: accept either {id, thumbnail, url} (channel) or {youtube_url} (legacy).
  const norm = (v) => {
    const ytId = v.id || youTubeId(v.url || v.youtube_url);
    return {
      ytId,
      title: v.title,
      url: v.url || v.youtube_url || (ytId ? `https://www.youtube.com/watch?v=${ytId}` : null),
      thumbnail: v.thumbnail || (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : null),
      views: v.views,
      tier: v.tier || "FREE",
    };
  };

  async function toggleSave(e, v) {
    e.stopPropagation();
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      showToast("Log in to save videos", "error");
      router.push("/auth");
      return;
    }
    setBusy(v.ytId);
    if (saved.has(v.ytId)) {
      const { error } = await supabase
        .from("saved_videos")
        .delete()
        .eq("user_id", user.id)
        .eq("youtube_id", v.ytId);
      if (!error) {
        setSaved((s) => {
          const n = new Set(s);
          n.delete(v.ytId);
          return n;
        });
        showToast("Removed from saved", "success");
      } else showToast(error.message, "error");
    } else {
      const { error } = await supabase.from("saved_videos").insert({
        user_id: user.id,
        youtube_id: v.ytId,
        title: v.title,
        thumbnail: v.thumbnail,
        url: v.url,
      });
      if (!error) {
        setSaved((s) => new Set(s).add(v.ytId));
        showToast("Saved to your dashboard", "success");
      } else showToast(error.message, "error");
    }
    setBusy(null);
    router.refresh();
  }

  function openVideo(v) {
    if (v.url) window.open(v.url, "_blank", "noopener");
    else showToast("Video link coming soon", "success");
  }

  if (!videos.length) {
    return (
      <div className="empty-state">
        <span className="empty-icon">🎬</span>
        <p>{emptyText}</p>
      </div>
    );
  }

  return (
    <div className={className}>
      {videos.map((raw) => {
        const v = norm(raw);
        return (
          <div className="glass video-card" key={v.ytId} onClick={() => openVideo(v)}>
            <div className="video-thumb">
              {v.thumbnail && (
                <img className="video-thumb-img" src={v.thumbnail} alt={v.title} />
              )}
              <span className="play">▶</span>
              <span className={`badge ${v.tier === "PREMIUM" ? "premium" : "free"}`}>
                {v.tier}
              </span>
              {savable && v.ytId && (
                <button
                  className={`video-save ${saved.has(v.ytId) ? "saved" : ""}`}
                  title={saved.has(v.ytId) ? "Remove" : "Save"}
                  disabled={busy === v.ytId}
                  onClick={(e) => toggleSave(e, v)}
                >
                  {saved.has(v.ytId) ? "★" : "☆"}
                </button>
              )}
            </div>
            <div className="video-meta">
              <h5>{v.title}</h5>
              <span>{v.views ? `${v.views} views` : "YouTube · @joshuaprime"}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
