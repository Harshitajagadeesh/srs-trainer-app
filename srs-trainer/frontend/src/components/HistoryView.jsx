import { useEffect, useState } from "react";
import api from "../api/axiosClient";
import {
  ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, Legend,
} from "recharts";

const scoreLabel = score => {
  if (score === null || score === undefined) return { text: "—", cls: "" };
  if (score >= 4) return { text: `${score} ✅`, cls: "score-high" };
  if (score >= 3) return { text: `${score} 🟡`, cls: "score-mid" };
  return              { text: `${score} ❌`, cls: "score-low" };
};

function StatCard({ label, value, icon, gradient }) {
  return (
    <div className="stat-card" style={gradient ? { borderColor: "transparent", background: gradient } : {}}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

export default function HistoryView() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [search, setSearch]   = useState("");

  useEffect(() => {
    api.get("/words/history")
      .then(res => setData(res.data))
      .catch(() => setError("Failed to load history"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="spinner-wrap">
      <div className="spinner" />
      <span>Loading history…</span>
    </div>
  );

  if (error) return (
    <div className="empty-state">
      <div className="empty-icon">⚠️</div>
      <p style={{ color: "#f87171" }}>{error}</p>
    </div>
  );

  if (!data) return null;

  const filtered = data.word_stats.filter(w =>
    w.word.toLowerCase().includes(search.toLowerCase()) ||
    w.language.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fade-in">
      <h2 className="section-title">Progress History</h2>

      {/* Stat cards */}
      <div className="stats-grid">
        <StatCard icon="📚" label="Total Words"    value={data.total_words}    />
        <StatCard icon="🔄" label="Total Reviews"  value={data.total_reviews}  />
        <StatCard icon="🎯" label="Accuracy"       value={`${data.accuracy_rate}%`} />
        <StatCard icon="🔥" label="Current Streak" value={`${data.current_streak}d`} />
      </div>

      {/* ── Charts ── */}
      {data.word_stats.length > 0 && (
        <div className="charts-row">

          {/* Bar chart – per-word accuracy */}
          <div className="glass-card chart-card">
            <div className="chart-title">📈 Word Accuracy</div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={data.word_stats.slice(0, 12).map(w => ({
                  name: w.word.length > 8 ? w.word.slice(0, 8) + "…" : w.word,
                  accuracy: w.accuracy ?? 0,
                }))}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 10 }}
                  labelStyle={{ color: "#e2e8f0" }}
                  itemStyle={{ color: "#a78bfa" }}
                  formatter={v => [`${v}%`, "Accuracy"]}
                />
                <Bar dataKey="accuracy" radius={[6, 6, 0, 0]}>
                  {data.word_stats.slice(0, 12).map((w, i) => (
                    <Cell
                      key={i}
                      fill={
                        (w.accuracy ?? 0) >= 70 ? "#a78bfa"
                        : (w.accuracy ?? 0) >= 40 ? "#facc15"
                        : "#f87171"
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pie chart – score distribution */}
          <div className="glass-card chart-card">
            <div className="chart-title">🎯 Score Distribution</div>
            {(() => {
              const high = data.word_stats.filter(w => (w.last_score ?? 0) >= 4).length;
              const mid  = data.word_stats.filter(w => (w.last_score ?? 0) >= 3 && (w.last_score ?? 0) < 4).length;
              const low  = data.word_stats.filter(w => (w.last_score ?? 0) < 3 && w.last_score !== null).length;
              const never = data.word_stats.filter(w => w.last_score === null).length;
              const pieData = [
                { name: "High (4-5)",  value: high,  color: "#a78bfa" },
                { name: "Mid (3)",     value: mid,   color: "#facc15" },
                { name: "Low (0-2)",   value: low,   color: "#f87171" },
                { name: "Not Reviewed",value: never,  color: "#475569" },
              ].filter(d => d.value > 0);
              return (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 10 }}
                      itemStyle={{ color: "#e2e8f0" }}
                    />
                    <Legend
                      iconType="circle"
                      iconSize={8}
                      wrapperStyle={{ fontSize: 12, color: "#94a3b8", paddingTop: 8 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              );
            })()}
          </div>

        </div>
      )}

      {/* Difficult words */}
      {data.difficult_words.length > 0 && (
        <div className="glass-card difficult-section">
          <div className="difficult-header">
            <span className="difficult-title">⚠️ Difficult Words</span>
            <span className="badge badge-due">{data.difficult_words.length} words</span>
          </div>
          <div className="difficult-list">
            {data.difficult_words.map(w => (
              <div key={w.id} className="difficult-chip">
                <span className="difficult-word">{w.word}</span>
                <span className="difficult-ef">EF {w.easiness_factor}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Word stats table */}
      {data.word_stats.length > 0 ? (
        <div className="glass-card table-card">
          <div className="table-header-row">
            <div className="table-title">Word Stats</div>
            <input
              className="srs-input table-search"
              placeholder="🔍  Search words…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="table-wrap">
            <table className="srs-table">
              <thead>
                <tr>
                  {["Word", "Language", "Reviews", "Accuracy", "Last Score", "EF", "Next Review"].map(h => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", color: "var(--text-muted)", padding: "2rem" }}>
                      No words match your search
                    </td>
                  </tr>
                ) : filtered.map(w => {
                  const { text, cls } = scoreLabel(w.last_score);
                  const efLow = w.easiness_factor !== null && w.easiness_factor < 2.3;
                  return (
                    <tr key={w.id}>
                      <td><span className="word-cell">{w.word}</span></td>
                      <td><span className="lang-badge">{w.language}</span></td>
                      <td>{w.total_reviews}</td>
                      <td>
                        <span className={`accuracy-val ${w.accuracy >= 70 ? "accuracy-high" : w.accuracy >= 40 ? "accuracy-mid" : "accuracy-low"}`}>
                          {w.accuracy !== null ? `${w.accuracy}%` : "—"}
                        </span>
                      </td>
                      <td className={cls}>{text}</td>
                      <td style={{ color: efLow ? "#f87171" : "var(--text-secondary)" }}>
                        {w.easiness_factor ?? "—"}
                        {efLow && <span style={{ marginLeft: 4 }}>⚠️</span>}
                      </td>
                      <td style={{ color: "var(--text-secondary)", fontSize: "0.82rem" }}>
                        {w.next_review ? new Date(w.next_review).toDateString() : <span className="badge badge-due">Due now</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="empty-state glass-card">
          <div className="empty-icon">📖</div>
          <h3 style={{ color: "var(--text-primary)" }}>No words yet</h3>
          <p>Head over to <strong>Add Word</strong> to start building your vocabulary deck!</p>
        </div>
      )}
    </div>
  );
}
