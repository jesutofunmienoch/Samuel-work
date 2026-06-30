import Link from "next/link";

export default function Footer({ minimal = false }) {
  if (minimal) {
    return (
      <footer>
        <div className="wrap">
          <div
            className="footer-bottom"
            style={{ borderTop: "none", paddingTop: 0 }}
          >
            <span>© 2026 JFX Trading Desk.</span>
            <span>Educational content only — not financial advice.</span>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer>
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <div className="brand" style={{ marginBottom: 12 }}>
              <span className="dot"></span>JFX
            </div>
            <p style={{ maxWidth: 260 }}>
              Structured trading education and mentorship — built on real,
              reviewed trades.
            </p>
          </div>
          <div>
            <h5>Platform</h5>
            <Link href="/home">Home</Link>
            <Link href="/auth?tab=register">Register</Link>
            <Link href="/dashboard">Dashboard</Link>
          </div>
          <div>
            <h5>Resources</h5>
            <Link href="/home">Templates</Link>
            <Link href="/home">Indicators</Link>
            <Link href="/home">Trading Journal</Link>
          </div>
          <div>
            <h5>Contact</h5>
            <Link href="/home#contact">Email Us</Link>
            <Link href="/home#contact">Telegram</Link>
            <Link href="/home#contact">WhatsApp</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 JFX Trading Desk. All rights reserved.</span>
          <span>Educational content only — not financial advice.</span>
        </div>
      </div>
    </footer>
  );
}
