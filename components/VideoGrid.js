"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/Toast";

/**
 * Renders a list of videos.
 * @param videos        array of video rows
 * @param className     wrapper class (e.g. "grid-4", "rec-list")
 * @param savable       show the save toggle (requires a logged-in user)
 * @param savedIds      Set/array of video ids the user has already saved
 * @param emptyText     text to show when there are no videos
 */
// Pull the 11-char video id out of any common YouTube URL form.
function youTubeId(url) {
  if (!url) return null;
  const m = url.match(
    /(?:youtu\.be\/|v=|\/embed\/|\/shorts\/)([A-Za-z0-9_-]{11})/
  );
  return m ? m[1] : null;
}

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

  async function toggleSave(e, videoId) {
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
    setBusy(videoId);
    const isSaved = saved.has(videoId);
    if (isSaved) {
      const { error } = await supabase
        .from("saved_videos")
        .delete()
        .eq("user_id", user.id)
        .eq("video_id", videoId);
      if (!error) {
        setSaved((s) => {
          const n = new Set(s);
          n.delete(videoId);
          return n;
        });
        showToast("Removed from saved", "success");
      } else showToast(error.message, "error");
    } else {
      const { error } = await supabase
        .from("saved_videos")
        .insert({ user_id: user.id, video_id: videoId });
      if (!error) {
        setSaved((s) => new Set(s).add(videoId));
        showToast("Saved to your dashboard", "success");
      } else showToast(error.message, "error");
    }
    setBusy(null);
    router.refresh();
  }

  function openVideo(v) {
    if (v.youtube_url) window.open(v.youtube_url, "_blank", "noopener");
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
      {videos.map((v) => {
        const ytId = youTubeId(v.youtube_url);
        return (
        <div
          className="glass video-card"
          key={v.id}
          onClick={() => openVideo(v)}
        >
          <div className="video-thumb">
            {ytId && (
              <img
                className="video-thumb-img"
                src={`https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`}
                alt={v.title}
              />
            )}
            <span className="play">▶</span>
            <span
              className={`badge ${
                v.tier === "PREMIUM" ? "premium" : "free"
              }`}
            >
              {v.tier}
            </span>
            {savable && (
              <button
                className={`video-save ${saved.has(v.id) ? "saved" : ""}`}
                title={saved.has(v.id) ? "Remove" : "Save"}
                disabled={busy === v.id}
                onClick={(e) => toggleSave(e, v.id)}
              >
                {saved.has(v.id) ? "★" : "☆"}
              </button>
            )}
          </div>
          <div className="video-meta">
            <h5>{v.title}</h5>
            <span>
              {v.duration} · {v.quality} · {v.views} views
            </span>
          </div>
        </div>
        );
      })}
    </div>
  );
}
