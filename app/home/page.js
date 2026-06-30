import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import TopNav from "@/components/TopNav";
import Ticker from "@/components/Ticker";
import VideoGrid from "@/components/VideoGrid";
import ResourceList from "@/components/ResourceList";
import MarketSnapshot from "@/components/MarketSnapshot";
import ContactForm from "@/components/ContactForm";
import Footer from "@/components/Footer";

export const dynamic = "force-dynamic";

function EventList({ events }) {
  if (!events.length) {
    return (
      <div className="empty-state">
        <span className="empty-icon">📅</span>
        <p>No events scheduled right now. Check back soon.</p>
      </div>
    );
  }
  return events.map((ev) => (
    <div className="list-row" key={ev.id}>
      <span>
        {ev.title} <span className="muted">· {ev.mode}</span>
      </span>
      <span className="muted">{ev.event_date}</span>
    </div>
  ));
}

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [
    { data: videos },
    { data: resources },
    { data: events },
    { data: blogs },
    { data: faqs },
  ] = await Promise.all([
    supabase.from("videos").select("*").order("created_at"),
    supabase.from("resources").select("*").order("created_at"),
    supabase.from("events").select("*").order("created_at"),
    supabase.from("blogs").select("*").order("created_at", { ascending: false }),
    supabase.from("faqs").select("*").order("created_at"),
  ]);

  let savedVideoIds = [];
  let savedResourceIds = [];
  let isPremium = false;
  if (user) {
    const [sv, sr, prof] = await Promise.all([
      supabase.from("saved_videos").select("video_id").eq("user_id", user.id),
      supabase
        .from("saved_resources")
        .select("resource_id")
        .eq("user_id", user.id),
      supabase.from("profiles").select("is_premium").eq("id", user.id).single(),
    ]);
    savedVideoIds = (sv.data || []).map((r) => r.video_id);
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

      {/* VIDEO FEED */}
      <section className="wrap" style={{ padding: "40px 0 10px" }}>
        <div className="section-head">
          <div>
            <span className="eyebrow">Video Library</span>
            <h2 className="section-title">Watch &amp; learn</h2>
          </div>
          <Link href="/dashboard" className="btn btn-ghost btn-sm">
            Go to dashboard →
          </Link>
        </div>
        <VideoGrid
          videos={videos || []}
          className="grid-4"
          savable
          savedIds={savedVideoIds}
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

      {/* EVENTS + BLOGS */}
      <section id="events" className="wrap" style={{ padding: "40px 0 10px" }}>
        <div className="two-col">
          <div className="glass-strong" style={{ padding: 24 }}>
            <div className="section-head" style={{ marginBottom: 14 }}>
              <h3
                style={{
                  fontFamily: "var(--font-display)",
                  color: "#fff",
                  fontSize: 17,
                }}
              >
                Upcoming events
              </h3>
            </div>
            <EventList events={upcoming} />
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
        </div>
        <div className="glass-strong" style={{ padding: 24, marginTop: 20 }}>
          <div className="section-head" style={{ marginBottom: 14 }}>
            <h3
              style={{
                fontFamily: "var(--font-display)",
                color: "#fff",
                fontSize: 17,
              }}
            >
              Previous events
            </h3>
          </div>
          <EventList events={past} />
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
            <p className="muted">
              Send a message and the desk will get back to you within a day. For
              urgent support, use the Telegram channel in your dashboard once
              registered.
            </p>
          </div>
          <ContactForm />
        </div>
      </section>

      <Footer minimal />
    </>
  );
}
