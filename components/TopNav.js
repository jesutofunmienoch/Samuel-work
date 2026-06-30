"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function TopNav({ active = "" }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setReady(true);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  return (
    <nav className="topnav">
      <div className="wrap">
        <Link href="/" className="brand">
          <span className="dot"></span>JFX
        </Link>
        <div className="nav-links">
          <Link href="/" className={active === "welcome" ? "active" : ""}>
            Welcome
          </Link>
          <Link href="/home" className={active === "home" ? "active" : ""}>
            Home
          </Link>
          <Link href="/home#events">Events</Link>
          <Link href="/home#contact">Contact</Link>
        </div>
        <div className="nav-cta">
          {ready && user ? (
            <Link href="/dashboard" className="btn btn-gold btn-sm">
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/auth" className="btn btn-ghost btn-sm">
                Log in
              </Link>
              <Link href="/auth?tab=register" className="btn btn-gold btn-sm">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
