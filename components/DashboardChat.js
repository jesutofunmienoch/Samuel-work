"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/Toast";

/**
 * Live support chat for the user's dashboard.
 * - Empty thread  → "No history yet".
 * - Has messages  → renders the conversation.
 * - Realtime: new admin replies appear instantly via Supabase Realtime.
 */
export default function DashboardChat({ userId, initialMessages = [] }) {
  const { showToast } = useToast();
  const [messages, setMessages] = useState(initialMessages);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);
  const supabase = useRef(createClient()).current;

  // Auto-scroll to the newest message.
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Subscribe to realtime inserts on this user's thread.
  useEffect(() => {
    const channel = supabase
      .channel(`chat:${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          setMessages((prev) =>
            prev.some((m) => m.id === payload.new.id)
              ? prev
              : [...prev, payload.new]
          );
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, userId]);

  async function send(e) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setSending(true);
    const { data, error } = await supabase
      .from("chat_messages")
      .insert({ user_id: userId, sender: "user", body })
      .select()
      .single();
    setSending(false);
    if (error) {
      showToast(error.message, "error");
      return;
    }
    setText("");
    setMessages((prev) =>
      prev.some((m) => m.id === data.id) ? prev : [...prev, data]
    );
  }

  return (
    <div className="chat-box">
      {messages.length === 0 ? (
        <div className="chat-empty">
          <span className="empty-icon">💬</span>
          <p>No history yet.</p>
          <p style={{ fontSize: 12 }}>
            Send a message to start a conversation with the desk.
          </p>
        </div>
      ) : (
        <div className="chat-scroll" ref={scrollRef}>
          {messages.map((m) => (
            <div key={m.id} className={`chat-bubble ${m.sender}`}>
              <span className="who">
                {m.sender === "admin" ? "JFX Desk" : "You"}
              </span>
              {m.body}
            </div>
          ))}
        </div>
      )}

      <form className="chat-input-row" onSubmit={send}>
        <input
          type="text"
          placeholder="Type a message…"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button className="btn btn-gold btn-sm" disabled={sending}>
          {sending ? "…" : "Send"}
        </button>
      </form>
    </div>
  );
}
