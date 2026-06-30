import { SOCIAL_LINKS } from "@/lib/config";

export default function SocialLinks() {
  return (
    <div className="social-links">
      {SOCIAL_LINKS.map((s) => (
        <a
          key={s.label}
          href={s.href}
          target="_blank"
          rel="noopener noreferrer"
          className="social-link"
        >
          <span className="social-ic">{s.icon}</span>
          {s.label}
        </a>
      ))}
    </div>
  );
}
