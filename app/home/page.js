import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getChannelVideos } from "@/lib/youtube";
import { YOUTUBE_CHANNEL_URL } from "@/lib/config";
import TopNav from "@/components/TopNav";
import Ticker from "@/components/Ticker";
import VideoGrid from "@/components/VideoGrid";
import ResourceList from "@/components/ResourceList";
import MarketSnapshot from "@/components/MarketSnapshot";
import ContactForm from "@/components/ContactForm";
import UtilityGrid from "@/components/UtilityGrid";
import EventCards from "@/components/EventCards";
import SocialLinks from "@/components/SocialLinks";
import Footer from "@/components/Footer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [
    videos,
    { data: resources },
    { data: events },
    { data: blogs },
    { data: faqs },
    { data: indicators },
    { data: templates },
    { data: news },
  ] = await Promise.all([
    getChannelVideos(8),
    supabase.from("resources").select("*").order("created_at"),
    supabase.from("events").select("*").order("created_at"),
    supabase.from("blogs").select("*").order("created_at", { ascending: false }),
    supabase.from("faqs").select("*").order("created_at"),
    supabase.from("indicators").select("*").order("created_at", { ascending: false }),
    supabase.from("templates").select("*").order("created_at", { ascending: false }),
    supabase.from("news").select("*").order("created_at", { ascending: false }),
  ]);

  let savedVideoIds = [];
  let savedResourceIds = [];
  let isPremium = false;
  if (user) {
    const [sv, sr, prof] = await Promise.all([
      supabase.from("saved_videos").select("youtube_id").eq("user_id", user.id),
      supabase
        .from("saved_resources")
        .select("resource_id")
        .eq("user_id", user.id),
      supabase.from("profiles").select("is_premium").eq("id", user.id).single(),
    ]);
    savedVideoIds = (sv.data || []).map((r) => r.youtube_id);
    savedResourceIds = (sr.data || []).map((r) => r.resource_id);
    isPremium = prof.data?.is_premium || false;
  }

  const upcoming = (events || []).filter((e) => !e.is_past);
  const past = (events || []).filter((e) => e.is_past);

  return (
    <>
      <TopNav active="home" />
      <Ticker />

      <section className="wrap" style={{ padding: "46px 0 0" }}>
        <span className="eyebrow">Content Hub</span>
        <h1
          className="section-title"
          style={{ fontSize: "clamp(26px,4vw,36px)", marginTop: 6 }}
        >
          Everything to study before you trade live
        </h1>
        <p className="muted" style={{ marginTop: 10, maxWidth: 560 }}>
          Browse free lessons, save resources for later, and check the market
          snapshot before your session.
        </p>
      </section>

      {/* VIDEO FEED — live from Joshua's YouTube channel */}
      <section className="wrap" style={{ padding: "40px 0 10px" }}>
        <div className="section-head">
          <div>
            <span className="eyebrow">Video Library · @joshuaprime</span>
            <h2 className="section-title">Watch &amp; learn</h2>
          </div>
          <a
            href={YOUTUBE_CHANNEL_URL}
            target="_blank"
            rel="noopener"
            className="btn btn-ghost btn-sm"
          >
            Visit channel →
          </a>
        </div>
        <VideoGrid
          videos={videos || []}
          className="grid-4"
          savable
          savedIds={savedVideoIds}
          emptyText="Could not load the channel feed right now. Please refresh."
        />
      </section>

      {/* RESOURCES */}
      <section className="wrap" style={{ padding: "40px 0 10px" }}>
        <div className="section-head">
          <div>
            <span className="eyebrow">Resources</span>
            <h2 className="section-title">PDFs, templates &amp; blogs</h2>
          </div>
        </div>
        <ResourceList
          resources={resources || []}
          className="grid-3"
          isPremiumUser={isPremium}
          savable
          savedIds={savedResourceIds}
        />
      </section>

      {/* MARKET DATA */}
      <section className="wrap" style={{ padding: "40px 0 10px" }}>
        <div className="section-head">
          <div>
            <span className="eyebrow">Live Snapshot</span>
            <h2 className="section-title">Market data, top movers</h2>
          </div>
          <span
            className="muted"
            style={{ fontSize: 12.5, fontFamily: "var(--font-mono)" }}
          >
            live feed
          </span>
        </div>
        <MarketSnapshot />
      </section>

      {/* INDICATORS / TEMPLATES / NEWS — posted from the admin utility page */}
      {(indicators || []).length > 0 && (
        <UtilityGrid
          eyebrow="Trading Tools"
          title="Indicators"
          items={indicators}
        />
      )}
      {(templates || []).length > 0 && (
        <UtilityGrid
          eyebrow="Trading Tools"
          title="Templates"
          items={templates}
        />
      )}
      {(news || []).length > 0 && (
        <UtilityGrid eyebrow="Updates" title="Trading news" items={news} />
      )}

      {/* EVENTS */}
      <section id="events" className="wrap" style={{ padding: "40px 0 10px" }}>
        <div className="section-head">
          <div>
            <span className="eyebrow">Events</span>
            <h2 className="section-title">Upcoming events</h2>
          </div>
        </div>
        <EventCards events={upcoming} />

        <div className="section-head" style={{ marginTop: 36 }}>
          <div>
            <span className="eyebrow">Archive</span>
            <h2 className="section-title">Previous events</h2>
          </div>
        </div>
        <EventCards events={past} pastLabel />

        <div className="glass-strong" style={{ padding: 24, marginTop: 30 }}>
          <div className="section-head" style={{ marginBottom: 14 }}>
            <h3
              style={{
                fontFamily: "var(--font-display)",
                color: "#fff",
                fontSize: 17,
              }}
            >
              Latest blog posts
            </h3>
          </div>
          {(blogs || []).length ? (
            blogs.map((b) => (
              <div className="list-row" key={b.id}>
                <span>{b.title}</span>
                <span className="muted">{b.published_at}</span>
              </div>
            ))
          ) : (
            <div className="empty-state">
              <p>No blog posts yet.</p>
            </div>
          )}
        </div>
      </section>

      {/* FAQ */}
      {(faqs || []).length > 0 && (
        <section className="wrap" style={{ padding: "40px 0 10px" }}>
          <div className="section-head">
            <div>
              <span className="eyebrow">FAQ</span>
              <h2 className="section-title">Frequently asked questions</h2>
            </div>
          </div>
          <div className="faq-list">
            {faqs.map((q) => (
              <details className="glass faq-item" key={q.id}>
                <summary>{q.question}</summary>
                <p>{q.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="wrap" style={{ padding: "50px 0 70px" }}>
        <div className="glass-strong" style={{ padding: 40, textAlign: "center" }}>
          <h2 className="section-title" style={{ marginBottom: 10 }}>
            Ready to track your own progress?
          </h2>
          <p className="muted" style={{ marginBottom: 22 }}>
            Create a free account to save videos, unlock premium resources, and
            get your personal dashboard.
          </p>
          <div
            style={{
              display: "flex",
              gap: 14,
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <Link href="/auth?tab=register" className="btn btn-gold">
              Register free
            </Link>
            <Link href="/auth" className="btn btn-ghost">
              Log in
            </Link>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="wrap" style={{ padding: "0 0 70px" }}>
        <div className="contact-grid">
          <div>
            <span className="eyebrow">Get in touch</span>
            <h2 className="section-title" style={{ marginBottom: 14 }}>
              Questions before you join?
            </h2>
            <p className="muted" style={{ marginBottom: 22 }}>
              Send a message and the desk will get back to you within a day. You
              can also reach Joshua directly on any of these channels:
            </p>
            <SocialLinks />
          </div>
          <ContactForm />
        </div>
      </section>

      <Footer minimal />
    </>
  );
}
