"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/Toast";

export default function AuthForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { showToast } = useToast();

  const initialTab = params.get("tab") === "register" ? "register" : "login";
  const redirectTo = params.get("redirect") || "/dashboard";

  const [tab, setTab] = useState(initialTab);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null); // { type, text }

  const [login, setLogin] = useState({ email: "", password: "" });
  const [reg, setReg] = useState({ fullname: "", email: "", password: "" });

  // Map Supabase auth errors to friendly messages.
  function friendlyError(error) {
    const msg = error?.message || "Something went wrong.";
    if (error?.status === 429 || /rate limit|too many|for security/i.test(msg)) {
      return "Too many attempts right now. Please wait a minute and try again. (This is Supabase's email rate limit — disabling email confirmation in your Supabase dashboard removes it.)";
    }
    if (/invalid login credentials/i.test(msg)) {
      return "Incorrect email or password.";
    }
    if (/email not confirmed/i.test(msg)) {
      return "Please confirm your email first (check your inbox), then log in.";
    }
    return msg;
  }

  async function handleLogin(e) {
    e.preventDefault();
    setMessage(null);
    if (!login.email.trim() || !login.password) {
      setMessage({ type: "error", text: "Email and password are required." });
      return;
    }
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: login.email.trim(),
      password: login.password,
    });
    setLoading(false);
    if (error) {
      setMessage({ type: "error", text: friendlyError(error) });
      return;
    }
    showToast("Welcome back! Redirecting…", "success");
    router.push(redirectTo);
    router.refresh();
  }

  async function handleRegister(e) {
    e.preventDefault();
    setMessage(null);
    if (!reg.fullname.trim() || !reg.email.trim() || !reg.password) {
      setMessage({ type: "error", text: "All fields are required." });
      return;
    }
    if (reg.password.length < 6) {
      setMessage({
        type: "error",
        text: "Password must be at least 6 characters.",
      });
      return;
    }
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: reg.email.trim(),
      password: reg.password,
      options: {
        data: { full_name: reg.fullname.trim() },
        emailRedirectTo:
          typeof window !== "undefined"
            ? `${window.location.origin}/dashboard`
            : undefined,
      },
    });
    setLoading(false);
    if (error) {
      setMessage({ type: "error", text: friendlyError(error) });
      return;
    }
    // If email confirmation is OFF, a session exists immediately.
    if (data.session) {
      showToast("Account created! Redirecting…", "success");
      router.push(redirectTo);
      router.refresh();
    } else {
      setMessage({
        type: "success",
        text: "Account created. Check your email to confirm, then log in.",
      });
      setTab("login");
    }
  }

  return (
    <>
      <div className="auth-tabs">
        <div
          className={`auth-tab ${tab === "login" ? "active" : ""}`}
          onClick={() => {
            setTab("login");
            setMessage(null);
          }}
        >
          Log in
        </div>
        <div
          className={`auth-tab ${tab === "register" ? "active" : ""}`}
          onClick={() => {
            setTab("register");
            setMessage(null);
          }}
        >
          Register
        </div>
      </div>

      {message && (
        <div className={`form-message ${message.type}`}>{message.text}</div>
      )}

      {tab === "login" ? (
        <form onSubmit={handleLogin}>
          <div className="field">
            <label>Email</label>
            <input
              type="email"
              placeholder="you@email.com"
              value={login.email}
              onChange={(e) =>
                setLogin((s) => ({ ...s, email: e.target.value }))
              }
            />
          </div>
          <div className="field">
            <label>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={login.password}
              onChange={(e) =>
                setLogin((s) => ({ ...s, password: e.target.value }))
              }
            />
          </div>
          <button
            type="submit"
            className="btn btn-gold btn-block"
            disabled={loading}
          >
            {loading ? <span className="spinner" /> : "Log in"}
          </button>
          <p
            className="muted"
            style={{ textAlign: "center", fontSize: 12.5, marginTop: 16 }}
          >
            No account?{" "}
            <a
              style={{ color: "var(--gold-soft)", cursor: "pointer" }}
              onClick={() => setTab("register")}
            >
              Register instead
            </a>
          </p>
        </form>
      ) : (
        <form onSubmit={handleRegister}>
          <div className="field">
            <label>Full name</label>
            <input
              type="text"
              placeholder="Your full name"
              value={reg.fullname}
              onChange={(e) =>
                setReg((s) => ({ ...s, fullname: e.target.value }))
              }
            />
          </div>
          <div className="field">
            <label>Email</label>
            <input
              type="email"
              placeholder="you@email.com"
              value={reg.email}
              onChange={(e) => setReg((s) => ({ ...s, email: e.target.value }))}
            />
          </div>
          <div className="field">
            <label>Password</label>
            <input
              type="password"
              placeholder="Create a password (min 6 chars)"
              value={reg.password}
              onChange={(e) =>
                setReg((s) => ({ ...s, password: e.target.value }))
              }
            />
          </div>
          <button
            type="submit"
            className="btn btn-gold btn-block"
            disabled={loading}
          >
            {loading ? <span className="spinner" /> : "Create account"}
          </button>
          <p
            className="muted"
            style={{ textAlign: "center", fontSize: 12.5, marginTop: 16 }}
          >
            Already have an account?{" "}
            <a
              style={{ color: "var(--gold-soft)", cursor: "pointer" }}
              onClick={() => setTab("login")}
            >
              Log in
            </a>
          </p>
        </form>
      )}
    </>
  );
}
