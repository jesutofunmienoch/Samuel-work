import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getChannelVideos } from "@/lib/youtube";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardChat from "@/components/DashboardChat";
import VideoGrid from "@/components/VideoGrid";
import ResourceList from "@/components/ResourceList";
import Spark from "@/components/Spark";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth?redirect=/dashboard");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const [
    { data: savedVideoRows },
    { data: savedResourceRows },
    recPool,
    { data: chatRows },
  ] = await Promise.all([
    supabase.from("saved_videos").select("*").eq("user_id", user.id),
    supabase
      .from("saved_resources")
      .select("resource_id, resources(*)")
      .eq("user_id", user.id),
    getChannelVideos(3),
    supabase
      .from("chat_messages")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true }),
  ]);

  // saved_videos rows already carry title/thumbnail/url; map to VideoGrid shape.
  const savedVideos = (savedVideoRows || []).map((r) => ({
    id: r.youtube_id,
    title: r.title,
    url: r.url,
    thumbnail: r.thumbnail,
    tier: "FREE",
  }));
  const savedResources = (savedResourceRows || [])
    .map((r) => r.resources)
    .filter(Boolean);
  const savedVideoIds = savedVideos.map((v) => v.id);
  const savedResourceIds = savedResources.map((r) => r.id);
  const recVideos = (recPool || []).slice(0, 1);

  const displayName =
    profile?.full_name?.trim() || user.email?.split("@")[0] || "trader";

  return (
    <div className="dash-shell">
      <DashboardSidebar isAdmin={profile?.role === "admin"} />

      <main className="dash-main">
        <div className="dash-topbar">
          <div>
            <h1>Welcome back, {displayName}</h1>
            <div className="sub">Here&apos;s where you left off.</div>
          </div>
          <Link href="/home" className="btn btn-gold btn-sm">
            Browse content
          </Link>
        </div>

        <div className="kpi-grid">
          <div className="glass kpi">
            <div className="k-label">Courses Progress</div>
            <div className="k-value">{profile?.courses_progress ?? 0}%</div>
            <div className="progress-bar">
              <div style={{ width: `${profile?.courses_progress ?? 0}%` }} />
            </div>
          </div>
          <div className="glass kpi">
            <div className="k-label">Win Rate</div>
            <div className="k-value">{profile?.win_rate ?? 0}%</div>
            <div className="k-delta up" style={{ color: "var(--green)" }}>
              ▲ tracked monthly
            </div>
          </div>
          <div className="glass kpi">
            <div className="k-label">Saved Videos</div>
            <div className="k-value">{savedVideos.length}</div>
            <div className="k-delta muted">in your library</div>
          </div>
          <div className="glass kpi">
            <div className="k-label">Saved Resources</div>
            <div className="k-value">{savedResources.length}</div>
            <div className="k-delta muted">
              {profile?.is_premium ? "premium active" : "free plan"}
            </div>
          </div>
        </div>

        <div className="two-col" style={{ marginBottom: 26 }}>
          <div className="glass-strong" style={{ padding: 24 }}>
            <div className="section-head" style={{ marginBottom: 14 }}>
              <h3
                style={{
                  fontFamily: "var(--font-display)",
                  color: "#fff",
                  fontSize: 17,
                }}
              >
                Performance
              </h3>
              <span className="muted" style={{ fontSize: 12 }}>
                last 30 days
              </span>
            </div>
            <Spark
              points={[10, 14, 12, 18, 15, 22, 19, 26, 23, 29, 27, 33]}
              style={{ height: 110 }}
            />
          </div>
          <div className="glass-strong" style={{ padding: 24 }}>
            <div className="section-head" style={{ marginBottom: 14 }}>
              <h3
                style={{
                  fontFamily: "var(--font-display)",
                  color: "#fff",
                  fontSize: 17,
                }}
              >
                Support chat
              </h3>
              <span className="muted" style={{ fontSize: 12 }}>
                live
              </span>
            </div>
            <DashboardChat userId={user.id} initialMessages={chatRows || []} />
          </div>
        </div>

        <div className="section-head">
          <div>
            <span className="eyebrow">Recommended</span>
            <h2 className="section-title">From the channel</h2>
          </div>
        </div>
        <div style={{ marginBottom: 34 }}>
          <VideoGrid
            videos={recVideos || []}
            className="grid-4"
            emptyText="No recommendations yet."
          />
        </div>

        <div className="section-head">
          <div>
            <span className="eyebrow">My Library</span>
            <h2 className="section-title">Saved videos</h2>
          </div>
        </div>
        <div style={{ marginBottom: 34 }}>
          <VideoGrid
            videos={savedVideos}
            className="grid-4"
            savable
            savedIds={savedVideoIds}
            emptyText="You haven't saved any videos yet. Browse the content hub to add some."
          />
        </div>

        <div className="section-head">
          <div>
            <span className="eyebrow">My Library</span>
            <h2 className="section-title">Saved resources</h2>
          </div>
        </div>
        <div style={{ marginBottom: 10 }}>
          {savedResources.length ? (
            <ResourceList
              resources={savedResources}
              className="grid-3"
              isPremiumUser={profile?.is_premium}
              savable
              savedIds={savedResourceIds}
            />
          ) : (
            <div className="empty-state">
              <span className="empty-icon">📄</span>
              <p>No saved resources yet.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
