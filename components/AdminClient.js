"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/Toast";

const TABS = [
  { key: "videos", label: "Videos" },
  { key: "resources", label: "Resources" },
  { key: "blogs", label: "Blog posts" },
  { key: "events", label: "Events" },
  { key: "faq", label: "FAQs" },
];

export default function AdminClient({
  initialVideos,
  initialResources,
  initialBlogs,
  initialEvents,
  initialFaqs,
  stats,
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const supabase = createClient();

  const [tab, setTab] = useState("videos");
  const [videos, setVideos] = useState(initialVideos);
  const [resources, setResources] = useState(initialResources);
  const [blogs, setBlogs] = useState(initialBlogs);
  const [events, setEvents] = useState(initialEvents);
  const [faqs, setFaqs] = useState(initialFaqs);
  const [busy, setBusy] = useState(false);

  async function insertRow(table, payload, setter) {
    setBusy(true);
    const { data, error } = await supabase
      .from(table)
      .insert(payload)
      .select()
      .single();
    setBusy(false);
    if (error) {
      showToast(error.message, "error");
      return null;
    }
    setter((rows) => [data, ...rows]);
    showToast("Saved", "success");
    router.refresh();
    return data;
  }

  async function deleteRow(table, id, setter) {
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) {
      showToast(error.message, "error");
      return;
    }
    setter((rows) => rows.filter((r) => r.id !== id));
    showToast("Removed", "success");
    router.refresh();
  }

  // ---- form submit handlers ----
  async function addVideo(e) {
    e.preventDefault();
    const f = e.target;
    const payload = {
      youtube_url: f.youtube_url.value.trim() || null,
      title: f.title.value.trim(),
      tier: f.tier.value,
      duration: f.duration.value.trim() || null,
      quality: f.quality.value.trim() || null,
      views: "0",
    };
    if (!payload.title) return showToast("Title is required", "error");
    const row = await insertRow("videos", payload, setVideos);
    if (row) f.reset();
  }

  async function addResource(e) {
    e.preventDefault();
    const f = e.target;
    const payload = {
      title: f.title.value.trim(),
      link: f.link.value.trim() || null,
      description: f.description.value.trim() || null,
      type: f.type.value,
      tier: f.tier.value,
    };
    if (!payload.title) return showToast("Title is required", "error");
    const row = await insertRow("resources", payload, setResources);
    if (row) f.reset();
  }

  async function addBlog(e) {
    e.preventDefault();
    const f = e.target;
    const payload = {
      title: f.title.value.trim(),
      body: f.body.value.trim() || null,
      published_at: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
      }),
    };
    if (!payload.title) return showToast("Title is required", "error");
    const row = await insertRow("blogs", payload, setBlogs);
    if (row) f.reset();
  }

  async function addEvent(e) {
    e.preventDefault();
    const f = e.target;
    const payload = {
      title: f.title.value.trim(),
      description: f.description.value.trim() || null,
      presenters: f.presenters.value.trim() || null,
      link: f.link.value.trim() || null,
      mode: f.mode.value,
      event_date: f.event_date.value.trim() || null,
      is_past: false,
    };
    if (!payload.title) return showToast("Event name is required", "error");
    const row = await insertRow("events", payload, setEvents);
    if (row) f.reset();
  }

  async function addFaq(e) {
    e.preventDefault();
    const f = e.target;
    const payload = {
      question: f.question.value.trim(),
      answer: f.answer.value.trim() || null,
    };
    if (!payload.question) return showToast("Question is required", "error");
    const row = await insertRow("faqs", payload, setFaqs);
    if (row) f.reset();
  }

  async function logout() {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const h3 = {
    fontFamily: "var(--font-display)",
    color: "#fff",
    fontSize: 16,
    marginBottom: 16,
  };

  return (
    <div className="dash-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="dot"></span>JFX{" "}
          <span
            className="muted"
            style={{ fontSize: 11, fontWeight: 500 }}
          >
            /admin
          </span>
        </div>
        {TABS.map((t) => (
          <button
            key={t.key}
            className={`side-link ${tab === t.key ? "active" : ""}`}
            onClick={() => setTab(t.key)}
          >
            <span className="ic">▣</span>
            {t.label}
          </button>
        ))}
        <div className="sidebar-bottom">
          <Link href="/home" className="side-link">
            <span className="ic">↩</span>Back to site
          </Link>
          <button className="side-link" onClick={logout}>
            <span className="ic">⏻</span>Log out
          </button>
        </div>
      </aside>

      <main className="dash-main">
        <div className="dash-topbar">
          <div>
            <h1>Admin dashboard</h1>
            <div className="sub">Manage content across the platform.</div>
          </div>
        </div>

        {/* STATS */}
        <div className="kpi-grid">
          <div className="glass kpi">
            <div className="k-label">Total Users</div>
            <div className="k-value">{stats.users.toLocaleString()}</div>
            <div className="k-delta muted">registered accounts</div>
          </div>
          <div className="glass kpi">
            <div className="k-label">Total Videos</div>
            <div className="k-value">{videos.length}</div>
            <div className="k-delta muted">in library</div>
          </div>
          <div className="glass kpi">
            <div className="k-label">Total Resources</div>
            <div className="k-value">{resources.length}</div>
            <div className="k-delta muted">downloadable</div>
          </div>
          <div className="glass kpi">
            <div className="k-label">Active Premium</div>
            <div className="k-value">{stats.premium}</div>
            <div className="k-delta muted">premium members</div>
          </div>
        </div>

        <div className="admin-tabs">
          {TABS.map((t) => (
            <div
              key={t.key}
              className={`admin-tab ${tab === t.key ? "active" : ""}`}
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </div>
          ))}
        </div>

        {/* VIDEOS */}
        {tab === "videos" && (
          <div className="two-col">
            <div className="glass-strong" style={{ padding: 24 }}>
              <h3 style={h3}>Add new video</h3>
              <form onSubmit={addVideo}>
                <div className="field">
                  <label>YouTube URL</label>
                  <input
                    name="youtube_url"
                    type="text"
                    placeholder="https://youtube.com/watch?v=..."
                  />
                </div>
                <div className="field">
                  <label>Title</label>
                  <input name="title" type="text" placeholder="Video title" />
                </div>
                <div className="field">
                  <label>Duration</label>
                  <input name="duration" type="text" placeholder="18:24" />
                </div>
                <div className="field">
                  <label>Quality</label>
                  <input name="quality" type="text" placeholder="1080p" />
                </div>
                <div className="field">
                  <label>Access tier</label>
                  <select name="tier" defaultValue="FREE">
                    <option>FREE</option>
                    <option>PREMIUM</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="btn btn-gold btn-block"
                  disabled={busy}
                >
                  Add video
                </button>
              </form>
            </div>
            <div className="glass-strong" style={{ padding: 24 }}>
              <h3 style={h3}>Existing videos</h3>
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Tier</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {videos.map((v) => (
                    <tr key={v.id}>
                      <td>{v.title}</td>
                      <td>{v.tier}</td>
                      <td className="row-actions">
                        <button
                          className="icon-btn"
                          title="Delete"
                          onClick={() => deleteRow("videos", v.id, setVideos)}
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* RESOURCES */}
        {tab === "resources" && (
          <div className="two-col">
            <div className="glass-strong" style={{ padding: 24 }}>
              <h3 style={{ ...h3, marginBottom: 6 }}>Add resources</h3>
              <p
                className="muted"
                style={{ fontSize: 12.5, marginBottom: 16 }}
              >
                Type: PDF · PPTX · Book
              </p>
              <form onSubmit={addResource}>
                <div className="field">
                  <label>Resource link</label>
                  <input name="link" type="text" placeholder="https://..." />
                </div>
                <div className="field">
                  <label>Resource title</label>
                  <input
                    name="title"
                    type="text"
                    placeholder="e.g. Weekly Bias Worksheet"
                  />
                </div>
                <div className="field">
                  <label>Resource description</label>
                  <textarea
                    name="description"
                    rows="3"
                    placeholder="Short description"
                  />
                </div>
                <div className="field">
                  <label>Type</label>
                  <select name="type" defaultValue="PDF">
                    <option>PDF</option>
                    <option>PPTX</option>
                    <option>Book</option>
                  </select>
                </div>
                <div className="field">
                  <label>Access tier</label>
                  <select name="tier" defaultValue="FREE">
                    <option>FREE</option>
                    <option>PREMIUM</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="btn btn-gold btn-block"
                  disabled={busy}
                >
                  Upload
                </button>
              </form>
            </div>
            <div className="glass-strong" style={{ padding: 24 }}>
              <h3 style={h3}>Resources</h3>
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Type</th>
                    <th>Tier</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {resources.map((r) => (
                    <tr key={r.id}>
                      <td>{r.title}</td>
                      <td>{r.type}</td>
                      <td>{r.tier}</td>
                      <td className="row-actions">
                        <button
                          className="icon-btn"
                          title="Delete"
                          onClick={() =>
                            deleteRow("resources", r.id, setResources)
                          }
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* BLOGS */}
        {tab === "blogs" && (
          <div className="two-col">
            <div className="glass-strong" style={{ padding: 24 }}>
              <h3 style={h3}>New blog post</h3>
              <form onSubmit={addBlog}>
                <div className="field">
                  <label>Title</label>
                  <input name="title" type="text" placeholder="Post title" />
                </div>
                <div className="field">
                  <label>Body</label>
                  <textarea
                    name="body"
                    rows="5"
                    placeholder="Write your post..."
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-gold btn-block"
                  disabled={busy}
                >
                  Publish
                </button>
              </form>
            </div>
            <div className="glass-strong" style={{ padding: 24 }}>
              <h3 style={h3}>Published posts</h3>
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Date</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {blogs.map((b) => (
                    <tr key={b.id}>
                      <td>{b.title}</td>
                      <td>{b.published_at}</td>
                      <td className="row-actions">
                        <button
                          className="icon-btn"
                          title="Delete"
                          onClick={() => deleteRow("blogs", b.id, setBlogs)}
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* EVENTS */}
        {tab === "events" && (
          <div className="two-col">
            <div className="glass-strong" style={{ padding: 24 }}>
              <h3 style={h3}>New event</h3>
              <form onSubmit={addEvent}>
                <div className="field">
                  <label>Event name</label>
                  <input
                    name="title"
                    type="text"
                    placeholder="e.g. FOMC Live Breakdown"
                  />
                </div>
                <div className="field">
                  <label>Event description</label>
                  <textarea name="description" rows="3" />
                </div>
                <div className="field">
                  <label>Presenters</label>
                  <input
                    name="presenters"
                    type="text"
                    placeholder="Joshua Adeshina"
                  />
                </div>
                <div className="field">
                  <label>Date</label>
                  <input name="event_date" type="text" placeholder="Jul 03" />
                </div>
                <div className="field">
                  <label>Mode</label>
                  <select name="mode" defaultValue="Zoom">
                    <option>Zoom</option>
                    <option>Telegram</option>
                    <option>In person</option>
                  </select>
                </div>
                <div className="field">
                  <label>Maps / URL link</label>
                  <input name="link" type="text" placeholder="https://..." />
                </div>
                <button
                  type="submit"
                  className="btn btn-gold btn-block"
                  disabled={busy}
                >
                  Upload
                </button>
              </form>
            </div>
            <div className="glass-strong" style={{ padding: 24 }}>
              <h3 style={h3}>Events</h3>
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((ev) => (
                    <tr key={ev.id}>
                      <td>{ev.title}</td>
                      <td>{ev.event_date}</td>
                      <td>{ev.is_past ? "Past" : "Upcoming"}</td>
                      <td className="row-actions">
                        <button
                          className="icon-btn"
                          title="Delete"
                          onClick={() => deleteRow("events", ev.id, setEvents)}
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* FAQ */}
        {tab === "faq" && (
          <div className="two-col">
            <div className="glass-strong" style={{ padding: 24 }}>
              <h3 style={h3}>New FAQ</h3>
              <form onSubmit={addFaq}>
                <div className="field">
                  <label>Question</label>
                  <input
                    name="question"
                    type="text"
                    placeholder="Frequently asked question"
                  />
                </div>
                <div className="field">
                  <label>Answer</label>
                  <textarea name="answer" rows="3" />
                </div>
                <button
                  type="submit"
                  className="btn btn-gold btn-block"
                  disabled={busy}
                >
                  Add FAQ
                </button>
              </form>
            </div>
            <div className="glass-strong" style={{ padding: 24 }}>
              <h3 style={h3}>FAQs</h3>
              <table>
                <thead>
                  <tr>
                    <th>Question</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {faqs.map((q) => (
                    <tr key={q.id}>
                      <td>{q.question}</td>
                      <td className="row-actions">
                        <button
                          className="icon-btn"
                          title="Delete"
                          onClick={() => deleteRow("faqs", q.id, setFaqs)}
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
