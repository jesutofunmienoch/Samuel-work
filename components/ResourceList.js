"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/Toast";

/**
 * Renders resource cards. Premium resources open a payment modal unless the
 * user is already premium. Free resources "download" (toast + open link).
 */
export default function ResourceList({
  resources = [],
  className = "grid-3",
  isPremiumUser = false,
  savable = false,
  savedIds = [],
}) {
  const { showToast } = useToast();
  const router = useRouter();
  const [modal, setModal] = useState(null); // resource being unlocked
  const [payStep, setPayStep] = useState("pay"); // 'pay' | 'unlock'
  const [paying, setPaying] = useState(false);
  const [saved, setSaved] = useState(() => new Set(savedIds));

  function handleAction(r) {
    const unlocked = r.tier !== "PREMIUM" || isPremiumUser;
    if (unlocked) {
      if (r.link) window.open(r.link, "_blank", "noopener");
      showToast(`Downloading "${r.title}"…`, "success");
    } else {
      setModal(r);
      setPayStep("pay");
    }
  }

  function mockPayment() {
    setPaying(true);
    setTimeout(() => {
      setPaying(false);
      setPayStep("unlock");
    }, 1100);
  }

  async function toggleSave(e, r) {
    e.stopPropagation();
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      showToast("Log in to save resources", "error");
      router.push("/auth");
      return;
    }
    if (saved.has(r.id)) {
      await supabase
        .from("saved_resources")
        .delete()
        .eq("user_id", user.id)
        .eq("resource_id", r.id);
      setSaved((s) => {
        const n = new Set(s);
        n.delete(r.id);
        return n;
      });
      showToast("Removed from saved", "success");
    } else {
      await supabase
        .from("saved_resources")
        .insert({ user_id: user.id, resource_id: r.id });
      setSaved((s) => new Set(s).add(r.id));
      showToast("Saved to your dashboard", "success");
    }
    router.refresh();
  }

  return (
    <>
      <div className={className}>
        {resources.map((r) => {
          const locked = r.tier === "PREMIUM" && !isPremiumUser;
          return (
            <div className="glass res-card" key={r.id}>
              <div className="res-icon">{r.type === "PDF" ? "📄" : "📊"}</div>
              <div style={{ flex: 1 }}>
                <h5>{r.title}</h5>
                <span>
                  {r.type} · {r.tier}
                </span>
              </div>
              {savable && (
                <button
                  className="icon-btn"
                  title={saved.has(r.id) ? "Remove" : "Save"}
                  onClick={(e) => toggleSave(e, r)}
                >
                  {saved.has(r.id) ? "★" : "☆"}
                </button>
              )}
              <button
                className={`btn btn-sm ${locked ? "btn-gold" : "btn-ghost"}`}
                onClick={() => handleAction(r)}
              >
                {locked ? "Unlock" : "Download"}
              </button>
            </div>
          );
        })}
      </div>

      <div className={`modal-overlay ${modal ? "show" : ""}`}>
        {modal && (
          <div className="glass-strong modal-box">
            <span className="modal-close" onClick={() => setModal(null)}>
              ✕
            </span>
            {payStep === "pay" ? (
              <>
                <h3>This is premium content</h3>
                <p>
                  Unlock &quot;{modal.title}&quot; to view and download.
                </p>
                <div className="field">
                  <label>Name</label>
                  <input type="text" placeholder="Your name" />
                </div>
                <div className="field">
                  <label>Email</label>
                  <input type="email" placeholder="you@email.com" />
                </div>
                <button
                  className="btn btn-gold btn-block"
                  onClick={mockPayment}
                  disabled={paying}
                >
                  {paying ? "Processing…" : "Pay & Unlock (demo)"}
                </button>
              </>
            ) : (
              <>
                <h3>Unlocked 🎉</h3>
                <p>Payment confirmed. Your download is ready.</p>
                <button
                  className="btn btn-gold btn-block"
                  onClick={() => {
                    showToast("Downloading file…", "success");
                    if (modal.link)
                      window.open(modal.link, "_blank", "noopener");
                    setModal(null);
                  }}
                >
                  Download file
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
}
