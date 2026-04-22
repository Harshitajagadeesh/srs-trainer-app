import { useState } from "react";
import api from "../api/axiosClient";

function Toast({ msg, type }) {
  if (!msg) return null;
  return <div className={`toast toast-${type}`}>{msg}</div>;
}

export default function AddWord() {
  const [form, setForm] = useState({ word: "", definition: "", language: "" });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSubmit = async () => {
    if (!form.word.trim() || !form.definition.trim() || !form.language.trim()) {
      showToast("Please fill in all fields", "error");
      return;
    }
    setLoading(true);
    try {
      await api.post("/words/", form);
      showToast(`"${form.word}" added successfully! 🎉`, "success");
      setForm({ word: "", definition: "", language: "" });
    } catch {
      showToast("Failed to add word. Is the backend running?", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in">
      <h2 className="section-title">
        <span>Add New Word</span>
      </h2>

      <div className="addword-card glass-card">
        {/* Card header */}
        <div className="addword-header">
          <div className="addword-header-icon">📝</div>
          <div>
            <div className="addword-header-title">Vocabulary Entry</div>
            <div className="addword-header-sub">Add a word to your learning deck</div>
          </div>
        </div>

        {/* Form fields */}
        <div className="addword-fields">
          <div className="field-group">
            <label className="field-label">Word</label>
            <input
              className="srs-input"
              placeholder="e.g. Ephemeral"
              value={form.word}
              onChange={e => setForm({ ...form, word: e.target.value })}
              onKeyDown={e => e.key === "Enter" && handleSubmit()}
            />
          </div>

          <div className="field-group">
            <label className="field-label">Definition</label>
            <input
              className="srs-input"
              placeholder="e.g. Lasting for a very short time"
              value={form.definition}
              onChange={e => setForm({ ...form, definition: e.target.value })}
              onKeyDown={e => e.key === "Enter" && handleSubmit()}
            />
          </div>

          <div className="field-group">
            <label className="field-label">Language</label>
            <input
              className="srs-input"
              placeholder="e.g. English, Spanish, Japanese…"
              value={form.language}
              onChange={e => setForm({ ...form, language: e.target.value })}
              onKeyDown={e => e.key === "Enter" && handleSubmit()}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="addword-actions">
          <button className="btn btn-ghost" onClick={() => setForm({ word: "", definition: "", language: "" })}>
            Clear
          </button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? <><span className="btn-spinner" />Saving…</> : <>＋ &nbsp;Add Word</>}
          </button>
        </div>

        {/* Tip */}
        <div className="addword-tip">
          💡 <strong>Tip:</strong> Words are reviewed using the SM-2 algorithm — the more you review, the longer the intervals between sessions.
        </div>
      </div>

      {toast && <Toast msg={toast.msg} type={toast.type} />}
    </div>
  );
}