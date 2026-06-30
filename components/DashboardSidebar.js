"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/Toast";

export default function DashboardSidebar({ isAdmin = false }) {
  const router = useRouter();
  const { showToast } = useToast();

  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    showToast("Logged out", "success");
    router.push("/");
    router.refresh();
  }

  const soon = (label) => () => showToast(`${label} — coming soon`, "success");

  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="dot"></span>JFX
      </div>
      <Link href="/dashboard" className="side-link active">
        <span className="ic">▣</span>Dashboard
      </Link>
      <Link href="/home" className="side-link">
        <span className="ic">▶</span>Videos
      </Link>
      <Link href="/home" className="side-link">
        <span className="ic">📄</span>Resources
      </Link>
      <Link href="/home#events" className="side-link">
        <span className="ic">📅</span>Events
      </Link>
      <button className="side-link" onClick={soon("Telegram channel")}>
        <span className="ic">✈</span>Telegram
      </button>
      <button className="side-link" onClick={soon("Customer support")}>
        <span className="ic">♥</span>Customer Support
      </button>
      {isAdmin && (
        <Link href="/admin" className="side-link">
          <span className="ic">⚙</span>Admin
        </Link>
      )}
      <div className="sidebar-bottom">
        <button className="side-link" onClick={logout}>
          <span className="ic">↩</span>Log out
        </button>
      </div>
    </aside>
  );
}
