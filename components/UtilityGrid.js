import Link from "next/link";

// Renders a grid of admin-posted items (indicators / templates / news).
// Each item: { id, title, description|body, link, image_url }
export default function UtilityGrid({ eyebrow, title, items = [] }) {
  return (
    <section className="wrap" style={{ padding: "40px 0 10px" }}>
      <div className="section-head">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h2 className="section-title">{title}</h2>
        </div>
      </div>
      <div className="grid-3">
        {items.map((it) => {
          const body = it.description || it.body;
          const card = (
            <div className="glass util-card" key={it.id}>
              {it.image_url ? (
                <img className="util-img" src={it.image_url} alt={it.title} />
              ) : (
                <div className="util-img util-img-fallback">{title[0]}</div>
              )}
              <div className="util-body">
                <h4>{it.title}</h4>
                {body && <p>{body}</p>}
                {it.link && <span className="util-cta">Open →</span>}
              </div>
            </div>
          );
          return it.link ? (
            <a
              key={it.id}
              href={it.link}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: "block" }}
            >
              {card}
            </a>
          ) : (
            card
          );
        })}
      </div>
    </section>
  );
}
