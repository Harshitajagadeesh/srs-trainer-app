import { useState } from "react";
import AddWord          from "./components/AddWord";
import ReviewSession    from "./components/ReviewSession";
import HistoryView      from "./components/HistoryView";
import UpcomingSchedule from "./components/UpcomingSchedule";
import "./App.css";

const TABS = [
  { id: "Review",   label: "Review",    icon: "⚡", desc: "Today's due words" },
  { id: "Add Word", label: "Add Word",  icon: "＋", desc: "Expand vocabulary" },
  { id: "Schedule", label: "Schedule",  icon: "📅", desc: "Upcoming reviews" },
  { id: "History",  label: "History",   icon: "📊", desc: "Progress & stats" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("Review");
  const active = TABS.find(t => t.id === activeTab);

  return (
    <div className="app-shell">

      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-logo">
            <span className="brand-logo-icon">🧠</span>
          </div>
          <div>
            <div className="brand-name">SRS Trainer</div>
            <div className="brand-tagline">Spaced Repetition</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {TABS.map(tab => (
            <button
              key={tab.id}
              className={`nav-item ${activeTab === tab.id ? "nav-item--active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="nav-icon">{tab.icon}</span>
              <span className="nav-text">
                <span className="nav-label">{tab.label}</span>
                <span className="nav-desc">{tab.desc}</span>
              </span>
              {activeTab === tab.id && <span className="nav-indicator" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="algo-badge">
            <span className="algo-dot"></span>
            SM-2 Algorithm
          </div>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="main-content">
        {/* Top bar */}
        <header className="topbar">
          <div className="topbar-left">
            <span className="topbar-icon">{active.icon}</span>
            <div>
              <h1 className="topbar-title">{active.label}</h1>
              <p className="topbar-desc">{active.desc}</p>
            </div>
          </div>
          <div className="topbar-right">
            <div className="topbar-date">
              {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            </div>
          </div>
        </header>

        {/* Page content */}
        <div className="page-content fade-in" key={activeTab}>
          {activeTab === "Review"   && <ReviewSession />}
          {activeTab === "Add Word" && <AddWord />}
          {activeTab === "Schedule" && <UpcomingSchedule />}
          {activeTab === "History"  && <HistoryView />}
        </div>
      </main>
    </div>
  );
}
