import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getChannelVideos } from "@/lib/youtube";
import { PROFILE_IMAGE } from "@/lib/config";
import TopNav from "@/components/TopNav";
import Ticker from "@/components/Ticker";
import Spark from "@/components/Spark";
import VideoGrid from "@/components/VideoGrid";
import ContactForm from "@/components/ContactForm";
import Footer from "@/components/Footer";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const supabase = await createClient();

  const [{ data: testimonials }, channelVideos] = await Promise.all([
    supabase.from("testimonials").select("*").limit(3),
    getChannelVideos(4),
  ]);
  const videos = channelVideos;

  return (
    <>
      <TopNav active="welcome" />
      <Ticker />

      {/* HERO */}
      <header className="hero">
        <div className="wrap hero-grid">
          <div>
            <span className="eyebrow">
              Trading Education · Mentorship · Signals
            </span>
            <h1>
              Trade with a <em>process</em>, not a feeling.
            </h1>
            <p className="lead">
              Joshua runs a structured curriculum for traders who are tired of
              guessing — order flow, risk frameworks, and a community that
              actually reviews its trades.
            </p>
            <div className="hero-actions">
              <Link href="/auth?tab=register" className="btn btn-gold">
                Start Free — Register
              </Link>
              <Link href="/auth" className="btn btn-ghost">
                I have an account
              </Link>
            </div>
          </div>
          <div className="glass-strong hero-card">
            <img
              className="avatar-ring avatar-img"
              src={PROFILE_IMAGE}
              alt="Joshua Adeshina"
              referrerPolicy="no-referrer"
            />
            <h3>Joshua Adeshina</h3>
            <p className="muted" style={{ fontSize: 13 }}>
              Lead Mentor, JFX Trading Desk
            </p>
            <Spark points={[12, 14, 11, 18, 16, 22, 20, 26, 24, 30]} />
            <div className="stat-row">
              <div>
                <div className="stat-num">5</div>
                <div className="stat-lbl">Years Trading</div>
              </div>
              <div>
                <div className="stat-num">340+</div>
                <div className="stat-lbl">Students Mentored</div>
              </div>
              <div>
                <div className="stat-num">$1.2M</div>
                <div className="stat-lbl">FX Managed</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ABOUT */}
      <section className="wrap" style={{ padding: "50px 0" }}>
        <div className="section-head">
          <div>
            <span className="eyebrow">About</span>
            <h2 className="section-title">
              Five years in the market, taught without the fluff
            </h2>
          </div>
        </div>
        <p
          className="muted"
          style={{ maxWidth: 680, fontSize: 15 }}
        >
          JFX started as a personal trade journal and grew into a desk: live
          signals, recorded breakdowns, and a dashboard that tracks what you&apos;ve
          actually learned instead of how many videos you&apos;ve watched. No
          &quot;get rich&quot; promises — just the same risk framework used on real
          capital.
        </p>
      </section>

      {/* SERVICES */}
      <section id="services" className="wrap" style={{ padding: "30px 0 60px" }}>
        <div className="section-head">
          <div>
            <span className="eyebrow">Services</span>
            <h2 className="section-title">What you get inside</h2>
          </div>
        </div>
        <div className="grid-3">
          <div className="glass card">
            <div className="icon">◎</div>
            <h4>One-on-One Mentorship</h4>
            <p>
              Weekly review sessions on your own charts and trade journal, not
              generic case studies.
            </p>
          </div>
          <div className="glass card">
            <div className="icon">⚡</div>
            <h4>Live Signals</h4>
            <p>
              Real-time entries across FX and crypto, delivered with the full
              reasoning attached.
            </p>
          </div>
          <div className="glass card">
            <div className="icon">▣</div>
            <h4>Premium Video Library</h4>
            <p>
              Structured course content from market structure basics through
              advanced risk modelling.
            </p>
          </div>
        </div>
      </section>

      {/* VIDEO PREVIEW */}
      <section className="wrap" style={{ padding: "0 0 60px" }}>
        <div className="section-head">
          <div>
            <span className="eyebrow">Latest Lessons</span>
            <h2 className="section-title">From the video library</h2>
          </div>
          <Link href="/home" className="btn btn-ghost btn-sm">
            View all
          </Link>
        </div>
        <VideoGrid videos={videos || []} className="grid-4" />
      </section>

      {/* TESTIMONIALS */}
      <section className="wrap" style={{ padding: "0 0 60px" }}>
        <div className="section-head">
          <div>
            <span className="eyebrow">Reviews</span>
            <h2 className="section-title">What traders say</h2>
          </div>
        </div>
        <div className="grid-3">
          {(testimonials || []).map((t) => (
            <div className="glass testimonial" key={t.id}>
              <p>&quot;{t.quote}&quot;</p>
              <div className="who">
                <div className="initial">{t.name?.[0] || "?"}</div>
                <div>
                  <div className="name">{t.name}</div>
                  <div className="role">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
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

      <Footer />
    </>
  );
}
