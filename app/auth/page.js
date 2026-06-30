import { Suspense } from "react";
import Link from "next/link";
import AuthForm from "@/components/AuthForm";

export const dynamic = "force-dynamic";

export default function AuthPage() {
  return (
    <>
      <nav className="topnav">
        <div className="wrap">
          <Link href="/" className="brand">
            <span className="dot"></span>JFX
          </Link>
          <div className="nav-links">
            <Link href="/">Welcome</Link>
            <Link href="/home">Home</Link>
          </div>
          <div className="nav-cta"></div>
        </div>
      </nav>

      <div className="auth-shell">
        <div className="glass-strong auth-box">
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <span className="eyebrow">Get started</span>
            <h2
              className="section-title"
              style={{ fontSize: 22, marginTop: 6 }}
            >
              Welcome to JFX
            </h2>
          </div>
          <Suspense fallback={null}>
            <AuthForm />
          </Suspense>
        </div>
      </div>
    </>
  );
}
