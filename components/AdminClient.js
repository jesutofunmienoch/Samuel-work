"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/Toast";

const TABS = [
  { key: "indicators", label: "Indicators" },
  { key: "templates", label: "Templates" },
  { key: "news", label: "News" },
  { key: "events", label: "Events" },
  { key: "resources", label: "Resources" },
  { key: "blogs", label: "Blog posts" },
  { key: "faq", label: "FAQs" },
  { key: "messages", label: "Contact inbox" },
  { key: "chat", label: "User chats" },
];

export default function AdminClient({
  adminId,
  stats,
  initialResources,
  initialBlogs,
  initialEvents,
  initialFaqs,
  initialIndicators,
  initialTemplates,
  initialNews,
  initialContact,
  initialChat,
  profiles,
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const supabase = useRef(createClient()).current;

  const [tab, setTab] = useState("indicators");
  const [busy, setBusy] = useState(false);

  const [indicators, setIndicators] = useState(initialIndicators);
  const [templates, setTemplates] = useState(initialTemplates);
  const [news, setNews] = useState(initialNews);
  const [events, setEvents] = useState(initialEvents);
  const [resources, setResources] = useState(initialResources);
  const [blogs, setBlogs] = useState(initialBlogs);
  const [faqs, setFaqs] = useState(initialFaqs);
  const [contact, setContact] = useState(initialContact);
  const [chat, setChat] = useState(initialChat);

  // ---------- generic CRUD ----------
  async function insertRow(table, payload, setter, reset) {
    setBusy(true);
    const { data, error } = await supabase
      .from(table)
      .insert(payload)
      .select()
      .single();
    setBusy(false);
    if (error) {
      showToast(error.message, "error");
      return;
    }
    setter((rows) => [data, ...rows]);
    showToast("Saved", "success");
    reset?.();
    router.refresh();
  }

  async function deleteRow(table, id, setter) {
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) return showToast(error.message, "error");
    setter((rows) => rows.filter((r) => r.id !== id));
    showToast("Removed", "success");
    router.refresh();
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

  // ---------- utility content form (indicators/templates) ----------
  function UtilityForm({ table, setter, withBody = false }) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = e.target;
          const payload = {
            title: f.title.value.trim(),
            link: f.link.value.trim() || null,
            image_url: f.image_url.value.trim() || null,
          };
          if (withBody) payload.body = f.body.value.trim() || null;
          else payload.description = f.description.value.trim() || null;
          if (!payload.title) return showToast("Title is required", "error");
          insertRow(table, payload, setter, () => f.reset());
        }}
      >
        <div className="field">
          <label>Title</label>
          <input name="title" placeholder="Title" />
        </div>
        <div className="field">
          <label>{withBody ? "Body" : "Description"}</label>
          <textarea
            name={withBody ? "body" : "description"}
            rows="3"
            placeholder="Short description"
          />
        </div>
        <div className="field">
          <label>Link (download / read more)</label>
          <input name="link" placeholder="https://..." />
        </div>
        <div className="field">
          <label>Image URL</label>
          <input name="image_url" placeholder="https://...jpg" />
        </div>
        <button className="btn btn-gold btn-block" disabled={busy}>
          Publish
        </button>
      </form>
    );
  }

  function UtilityTable({ rows, table, setter }) {
    return (
      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Link</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{r.title}</td>
              <td>{r.link ? "yes" : "—"}</td>
              <td className="row-actions">
                <button
                  className="icon-btn"
                  onClick={() => deleteRow(table, r.id, setter)}
                >
                  ✕
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  // ---------- chat threads ----------
  const profileById = useMemo(() => {
    const m = {};
    for (const p of profiles) m[p.id] = p;
    return m;
  }, [profiles]);

  const threads = useMemo(() => {
    const map = new Map();
    for (const m of chat) {
      if (!map.has(m.user_id)) map.set(m.user_id, []);
      map.get(m.user_id).push(m);
    }
    return [...map.entries()].map(([userId, msgs]) => ({
      userId,
      msgs,
      last: msgs[msgs.length - 1],
      who:
        profileById[userId]?.full_name ||
        profileById[userId]?.email ||
        userId.slice(0, 8),
    }));
  }, [chat, profileById]);

  const [activeThread, setActiveThread] = useState(null);
  const [reply, setReply] = useState("");

  // realtime: pick up new chat messages (any thread) while on the chat tab
  useEffect(() => {
    const channel = supabase
      .channel("admin-chat")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "chat_messages" },
        (payload) => {
          setChat((prev) =>
            prev.some((m) => m.id === payload.new.id)
              ? prev
              : [...prev, payload.new]
          );
        }
      )
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, [supabase]);

  async function sendReply(e) {
    e.preventDefault();
    const body = reply.trim();
    if (!body || !activeThread) return;
    const { data, error } = await supabase
      .from("chat_messages")
      .insert({ user_id: activeThread, sender: "admin", body })
      .select()
      .single();
    if (error) return showToast(error.message, "error");
    setReply("");
    setChat((prev) =>
      prev.some((m) => m.id === data.id) ? prev : [...prev, data]
    );
  }

  const activeMsgs = chat
    .filter((m) => m.user_id === activeThread)
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

  return (
    <div className="dash-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="dot"></span>JFX{" "}
          <span className="muted" style={{ fontSize: 11, fontWeight: 500 }}>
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

        <div className="kpi-grid">
          <div className="glass kpi">
            <div className="k-label">Total Users</div>
            <div className="k-value">{stats.users}</div>
          </div>
          <div className="glass kpi">
            <div className="k-label">Active Premium</div>
            <div className="k-value">{stats.premium}</div>
          </div>
          <div className="glass kpi">
            <div className="k-label">Events</div>
            <div className="k-value">{events.length}</div>
          </div>
          <div className="glass kpi">
            <div className="k-label">Contact messages</div>
            <div className="k-value">{contact.length}</div>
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

        {/* INDICATORS */}
        {tab === "indicators" && (
          <div className="two-col">
            <div className="glass-strong" style={{ padding: 24 }}>
              <h3 style={h3}>Post an indicator</h3>
              <UtilityForm table="indicators" setter={setIndicators} />
            </div>
            <div className="glass-strong" style={{ padding: 24 }}>
              <h3 style={h3}>Indicators</h3>
              <UtilityTable rows={indicators} table="indicators" setter={setIndicators} />
            </div>
          </div>
        )}

        {/* TEMPLATES */}
        {tab === "templates" && (
          <div className="two-col">
            <div className="glass-strong" style={{ padding: 24 }}>
              <h3 style={h3}>Post a template</h3>
              <UtilityForm table="templates" setter={setTemplates} />
            </div>
            <div className="glass-strong" style={{ padding: 24 }}>
              <h3 style={h3}>Templates</h3>
              <UtilityTable rows={templates} table="templates" setter={setTemplates} />
            </div>
          </div>
        )}

        {/* NEWS */}
        {tab === "news" && (
          <div className="two-col">
            <div className="glass-strong" style={{ padding: 24 }}>
              <h3 style={h3}>Post trading news</h3>
              <UtilityForm table="news" setter={setNews} withBody />
            </div>
            <div className="glass-strong" style={{ padding: 24 }}>
              <h3 style={h3}>News</h3>
              <UtilityTable rows={news} table="news" setter={setNews} />
            </div>
          </div>
        )}

        {/* EVENTS */}
        {tab === "events" && (
          <div className="two-col">
            <div className="glass-strong" style={{ padding: 24 }}>
              <h3 style={h3}>Create an event</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = e.target;
                  const payload = {
                    title: f.title.value.trim(),
                    location: f.location.value.trim() || null,
                    image_url: f.image_url.value.trim() || null,
                    event_date: f.event_date.value.trim() || null,
                    mode: f.mode.value,
                    description: f.description.value.trim() || null,
                    presenters: f.presenters.value.trim() || null,
                    link: f.link.value.trim() || null,
                    is_past: false,
                  };
                  if (!payload.title)
                    return showToast("Event name is required", "error");
                  if (!payload.location)
                    return showToast("Location is required", "error");
                  insertRow("events", payload, setEvents, () => f.reset());
                }}
              >
                <div className="field">
                  <label>Event name *</label>
                  <input name="title" placeholder="e.g. Lagos Trading Summit" />
                </div>
                <div className="field">
                  <label>Location *</label>
                  <input name="location" placeholder="e.g. Lagos, Nigeria" />
                </div>
                <div className="field">
                  <label>Event image URL</label>
                  <input name="image_url" placeholder="https://...jpg" />
                </div>
                <div className="field">
                  <label>Date</label>
                  <input name="event_date" placeholder="Jul 04" />
                </div>
                <div className="field">
                  <label>Mode</label>
                  <select name="mode" defaultValue="In person">
                    <option>In person</option>
                    <option>Zoom</option>
                    <option>Telegram</option>
                  </select>
                </div>
                <div className="field">
                  <label>Description</label>
                  <textarea name="description" rows="3" />
                </div>
                <div className="field">
                  <label>Presenters</label>
                  <input name="presenters" placeholder="Joshua Adeshina" />
                </div>
                <div className="field">
                  <label>Maps / details link</label>
                  <input name="link" placeholder="https://maps.google.com/..." />
                </div>
                <button className="btn btn-gold btn-block" disabled={busy}>
                  Upload event
                </button>
              </form>
            </div>
            <div className="glass-strong" style={{ padding: 24 }}>
              <h3 style={h3}>Events</h3>
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Location</th>
                    <th>Date</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((ev) => (
                    <tr key={ev.id}>
                      <td>{ev.title}</td>
                      <td>{ev.location || "—"}</td>
                      <td>{ev.event_date || "—"}</td>
                      <td className="row-actions">
                        <button
                          className="icon-btn"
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

        {/* RESOURCES */}
        {tab === "resources" && (
          <div className="two-col">
            <div className="glass-strong" style={{ padding: 24 }}>
              <h3 style={h3}>Add a resource</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = e.target;
                  const payload = {
                    title: f.title.value.trim(),
                    link: f.link.value.trim() || null,
                    description: f.description.value.trim() || null,
                    type: f.type.value,
                    tier: f.tier.value,
                  };
                  if (!payload.title)
                    return showToast("Title is required", "error");
                  insertRow("resources", payload, setResources, () => f.reset());
                }}
              >
                <div className="field">
                  <label>Resource link</label>
                  <input name="link" placeholder="https://..." />
                </div>
                <div className="field">
                  <label>Title</label>
                  <input name="title" placeholder="e.g. Weekly Bias Worksheet" />
                </div>
                <div className="field">
                  <label>Description</label>
                  <textarea name="description" rows="3" />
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
                <button className="btn btn-gold btn-block" disabled={busy}>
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
              <form
                onSubmit={(e) => {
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
                  if (!payload.title)
                    return showToast("Title is required", "error");
                  insertRow("blogs", payload, setBlogs, () => f.reset());
                }}
              >
                <div className="field">
                  <label>Title</label>
                  <input name="title" placeholder="Post title" />
                </div>
                <div className="field">
                  <label>Body</label>
                  <textarea name="body" rows="5" placeholder="Write your post..." />
                </div>
                <button className="btn btn-gold btn-block" disabled={busy}>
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

        {/* FAQ */}
        {tab === "faq" && (
          <div className="two-col">
            <div className="glass-strong" style={{ padding: 24 }}>
              <h3 style={h3}>New FAQ</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = e.target;
                  const payload = {
                    question: f.question.value.trim(),
                    answer: f.answer.value.trim() || null,
                  };
                  if (!payload.question)
                    return showToast("Question is required", "error");
                  insertRow("faqs", payload, setFaqs, () => f.reset());
                }}
              >
                <div className="field">
                  <label>Question</label>
                  <input name="question" placeholder="Frequently asked question" />
                </div>
                <div className="field">
                  <label>Answer</label>
                  <textarea name="answer" rows="3" />
                </div>
                <button className="btn btn-gold btn-block" disabled={busy}>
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

        {/* CONTACT INBOX */}
        {tab === "messages" && (
          <div className="glass-strong" style={{ padding: 24 }}>
            <h3 style={h3}>Contact messages</h3>
            {contact.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon">📭</span>
                <p>No messages yet.</p>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>From</th>
                    <th>Message</th>
                    <th>Reply</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {contact.map((m) => (
                    <tr key={m.id}>
                      <td>
                        <strong>{m.name}</strong>
                        <br />
                        <span className="muted" style={{ fontSize: 12 }}>
                          {m.email}
                        </span>
                      </td>
                      <td>{m.message}</td>
                      <td>
                        <a
                          className="btn btn-ghost btn-sm"
                          href={`mailto:${m.email}?subject=Re: your message to JFX`}
                        >
                          Email back
                        </a>
                      </td>
                      <td className="row-actions">
                        <button
                          className="icon-btn"
                          onClick={() =>
                            deleteRow("contact_messages", m.id, setContact)
                          }
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* USER CHATS */}
        {tab === "chat" && (
          <div className="two-col">
            <div className="glass-strong" style={{ padding: 20 }}>
              <h3 style={h3}>Conversations</h3>
              {threads.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-icon">💬</span>
                  <p>No conversations yet.</p>
                </div>
              ) : (
                <div className="thread-list">
                  {threads.map((t) => (
                    <div
                      key={t.userId}
                      className={`thread-item ${
                        activeThread === t.userId ? "active" : ""
                      }`}
                      onClick={() => setActiveThread(t.userId)}
                    >
                      <strong>{t.who}</strong>
                      <div className="muted" style={{ fontSize: 12 }}>
                        {t.last?.body?.slice(0, 40)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="glass-strong" style={{ padding: 20 }}>
              <h3 style={h3}>
                {activeThread
                  ? profileById[activeThread]?.full_name ||
                    profileById[activeThread]?.email ||
                    "Conversation"
                  : "Select a conversation"}
              </h3>
              {activeThread ? (
                <div className="chat-box">
                  <div className="chat-scroll">
                    {activeMsgs.map((m) => (
                      <div key={m.id} className={`chat-bubble ${m.sender}`}>
                        <span className="who">
                          {m.sender === "admin" ? "You (Desk)" : t_who(m, profileById)}
                        </span>
                        {m.body}
                      </div>
                    ))}
                  </div>
                  <form className="chat-input-row" onSubmit={sendReply}>
                    <input
                      placeholder="Type a reply…"
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                    />
                    <button className="btn btn-gold btn-sm">Send</button>
                  </form>
                </div>
              ) : (
                <div className="empty-state">
                  <p>Pick a conversation on the left to reply.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function t_who(m, profileById) {
  return (
    profileById[m.user_id]?.full_name ||
    profileById[m.user_id]?.email ||
    "User"
  );
}
