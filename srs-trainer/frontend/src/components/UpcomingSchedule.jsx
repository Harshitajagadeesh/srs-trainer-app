import { useEffect, useState } from "react";
import api from "../api/axiosClient";

const daysUntil = dateStr => {
  if (!dateStr) return null;
  return Math.ceil((new Date(dateStr) - new Date()) / (1000 * 60 * 60 * 24));
};

const badge = days => {
  if (days === null || days <= 0) return { label: "Due now",   cls: "badge-due",  icon: "🔴" };
  if (days === 1)                  return { label: "Tomorrow",  cls: "badge-soon", icon: "🟡" };
  return                                  { label: `In ${days}d`, cls: "badge-ok", icon: "🟢" };
};

export default function UpcomingSchedule() {
  const [words, setWords]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [filter, setFilter]   = useState("all");

  useEffect(() => {
    api.get("/words/history")
      .then(res => {
        const sorted = [...res.data.word_stats].sort((a, b) => {
          if (!a.next_review) return -1;
          if (!b.next_review) return  1;
          return new Date(a.next_review) - new Date(b.next_review);
        });
        setWords(sorted);
      })
      .catch(() => setError("Failed to load schedule"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="spinner-wrap">
      <div className="spinner" />
      <span>Loading schedule…</span>
    </div>
  );

  if (error) return (
    <div className="empty-state">
      <div className="empty-icon">⚠️</div>
      <p style={{ color: "#f87171" }}>{error}</p>
    </div>
  );

  const filtered = words.filter(w => {
    if (filter === "all")  return true;
    const d = daysUntil(w.next_review);
    if (filter === "due")  return d === null || d <= 0;
    if (filter === "soon") return d === 1;
    if (filter === "later") return d > 1;
    return true;
  });

  const dueCount   = words.filter(w => { const d = daysUntil(w.next_review); return d === null || d <= 0; }).length;
  const soonCount  = words.filter(w => daysUntil(w.next_review) === 1).length;
  const laterCount = words.filter(w => daysUntil(w.next_review) > 1).length;

  return (
    <div className="fade-in">
      <h2 className="section-title">Upcoming Schedule</h2>

      {/* Filter pills */}
      <div className="schedule-filters">
        {[
          { id: "all",   label: `All (${words.length})` },
          { id: "due",   label: `Due now (${dueCount})` },
          { id: "soon",  label: `Tomorrow (${soonCount})` },
          { id: "later", label: `Later (${laterCount})` },
        ].map(f => (
          <button
            key={f.id}
            className={`filter-pill ${filter === f.id ? "filter-pill--active" : ""}`}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Word grid */}
      {filtered.length === 0 ? (
        <div className="empty-state glass-card">
          <div className="empty-icon">📅</div>
          <p>No words match this filter.</p>
        </div>
      ) : (
        <div className="schedule-grid">
          {filtered.map(w => {
            const days = daysUntil(w.next_review);
            const { label, cls, icon } = badge(days);
            return (
              <div key={w.id} className="schedule-card glass-card">
                <div className="schedule-card-top">
                  <div className="schedule-word">{w.word}</div>
                  <span className={`badge ${cls}`}>{icon} {label}</span>
                </div>
                <div className="schedule-lang">{w.language || "Unknown"}</div>

                <div className="schedule-meta">
                  <div className="schedule-meta-item">
                    <span className="meta-label">Reviews</span>
                    <span className="meta-value">{w.total_reviews ?? 0}</span>
                  </div>
                  <div className="schedule-meta-item">
                    <span className="meta-label">Accuracy</span>
                    <span className="meta-value">{w.accuracy !== null ? `${w.accuracy}%` : "—"}</span>
                  </div>
                  <div className="schedule-meta-item">
                    <span className="meta-label">EF</span>
                    <span className="meta-value" style={{ color: w.easiness_factor < 2.3 ? "#f87171" : "inherit" }}>
                      {w.easiness_factor ?? "—"}
                    </span>
                  </div>
                </div>

                {w.next_review && (
                  <div className="schedule-date">
                    📅 {new Date(w.next_review).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
