import { useEffect, useState } from "react";
import api from "../api/axiosClient";

const SCORE_LABELS = ["Blackout", "Wrong", "Hard", "OK", "Good", "Easy"];
const SCORE_COLORS = ["#f87171", "#fb923c", "#facc15", "#a3e635", "#4ade80", "#60a5fa"];

function Toast({ msg, type }) {
  if (!msg) return null;
  return <div className={`toast toast-${type}`}>{msg}</div>;
}

export default function ReviewSession() {
  const [words, setWords]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast]     = useState(null);
  const [done, setDone]       = useState(false);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  };

  useEffect(() => {
    api.get("/words/due")
      .then(res => {
        setWords(res.data);
        if (res.data.length === 0) setDone(true);
      })
      .catch(() => showToast("Error loading due words", "error"))
      .finally(() => setLoading(false));
  }, []);

  const review = async (id, score) => {
    setSubmitting(true);
    try {
      await api.post(`/words/${id}/review`, { score });
      showToast(`Score ${score} — ${SCORE_LABELS[score]}! Next review scheduled ✓`, "success");

      setTimeout(() => {
        const next = current + 1;
        if (next >= words.length) {
          setDone(true);
        } else {
          setCurrent(next);
          setRevealed(false);
        }
        setSubmitting(false);
      }, 600);
    } catch {
      showToast("Error submitting review", "error");
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="spinner-wrap">
        <div className="spinner" />
        <span>Loading due words…</span>
      </div>
    );
  }

  if (done || words.length === 0) {
    return (
      <div className="fade-in">
        <h2 className="section-title">Review</h2>
        <div className="empty-state glass-card" style={{ padding: "4rem 2rem" }}>
          <div className="empty-icon">🎉</div>
          <h3 style={{ fontSize: "1.4rem", color: "var(--text-primary)" }}>All caught up!</h3>
          <p>No words due for review today. Come back tomorrow to keep your streak going!</p>
        </div>
      </div>
    );
  }

  const w = words[current];
  const isHard = w.easiness_factor && w.easiness_factor < 2.3;
  const progress = ((current) / words.length) * 100;

  return (
    <div className="fade-in">
      <div className="review-header">
        <h2 className="section-title" style={{ marginBottom: 0 }}>Review</h2>
        <div className="review-counter">
          <span className="review-counter-current">{current + 1}</span>
          <span className="review-counter-sep">/</span>
          <span className="review-counter-total">{words.length}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>

      {/* Word card */}
      <div className="review-card glass-card">
        {/* Top meta */}
        <div className="review-card-meta">
          {isHard && <span className="chip-hard">🔴 Difficult word</span>}
          <div className="review-ef">
            EF: <strong>{w.easiness_factor?.toFixed(2) ?? "—"}</strong>
          </div>
        </div>

        {/* Word */}
        <div className="review-word">{w.word}</div>

        {/* Language tag */}
        <div className="review-lang">{w.language || "Unknown"}</div>

        {/* Definition reveal */}
        {!revealed ? (
          <button className="btn btn-reveal" onClick={() => setRevealed(true)}>
            Reveal Definition
          </button>
        ) : (
          <div className="review-definition fade-in">
            <div className="review-def-label">Definition</div>
            <div className="review-def-text">{w.definition}</div>
          </div>
        )}

        {/* Score buttons */}
        {revealed && (
          <div className="review-scores fade-in">
            <div className="review-scores-label">How well did you recall?</div>
            <div className="review-scores-grid">
              {[0,1,2,3,4,5].map(s => (
                <button
                  key={s}
                  className={`score-btn score-btn-${s}`}
                  onClick={() => review(w.id, s)}
                  disabled={submitting}
                  title={SCORE_LABELS[s]}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="review-scores-hints">
              {SCORE_LABELS.map((l, i) => (
                <span key={i} style={{ color: SCORE_COLORS[i], fontSize: "0.7rem", fontWeight: 600 }}>{l}</span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Next review info */}
      {w.next_review && (
        <div className="review-next">
          Last reviewed: {new Date(w.next_review).toDateString()}
        </div>
      )}

      {toast && <Toast msg={toast.msg} type={toast.type} />}
    </div>
  );
}