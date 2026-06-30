// Renders event cards with image, name, location, date.
// Each event: { id, title, event_date, mode, location, description, image_url, link }
export default function EventCards({ events = [], pastLabel = false }) {
  if (!events.length) {
    return (
      <div className="empty-state">
        <span className="empty-icon">📅</span>
        <p>
          {pastLabel
            ? "No past events yet."
            : "No events scheduled right now. Check back soon."}
        </p>
      </div>
    );
  }

  return (
    <div className="grid-3">
      {events.map((ev) => {
        const card = (
          <div className="glass event-card" key={ev.id}>
            {ev.image_url ? (
              <img className="event-img" src={ev.image_url} alt={ev.title} />
            ) : (
              <div className="event-img event-img-fallback">📅</div>
            )}
            <div className="event-body">
              <h4>{ev.title}</h4>
              <div className="event-meta">
                {ev.event_date && <span>🗓 {ev.event_date}</span>}
                {ev.location && <span>📍 {ev.location}</span>}
                {ev.mode && <span>💻 {ev.mode}</span>}
              </div>
              {ev.description && <p>{ev.description}</p>}
              {ev.presenters && (
                <p className="event-presenter">With {ev.presenters}</p>
              )}
              {ev.link && <span className="util-cta">Details / location →</span>}
            </div>
          </div>
        );
        return ev.link ? (
          <a
            key={ev.id}
            href={ev.link}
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
  );
}
