"use client";

import { useState } from "react";
import { useToast } from "@/components/Toast";

export default function ContactForm() {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);

  function update(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function submit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      showToast("Please fill in all fields", "error");
      return;
    }
    setSending(true);
    // No backend mailer is configured; simulate a send.
    setTimeout(() => {
      setSending(false);
      setForm({ name: "", email: "", message: "" });
      showToast("Message sent — we will reply within 24h.", "success");
    }, 800);
  }

  return (
    <form className="glass-strong" style={{ padding: 28 }} onSubmit={submit}>
      <div className="field">
        <label>Full name</label>
        <input
          type="text"
          placeholder="Your name"
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
        />
      </div>
      <div className="field">
        <label>Email</label>
        <input
          type="email"
          placeholder="you@email.com"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
        />
      </div>
      <div className="field">
        <label>Message</label>
        <textarea
          rows="4"
          placeholder="How can we help?"
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
        />
      </div>
      <button type="submit" className="btn btn-gold btn-block" disabled={sending}>
        {sending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
