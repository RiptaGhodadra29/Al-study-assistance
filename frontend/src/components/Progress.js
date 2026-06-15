import React, { useEffect, useState } from "react";
import { Flame, Target, Trophy, Brain, Layers, MessageSquareText, Zap } from "lucide-react";
import { getStats, accuracy, levelInfo } from "../lib/stats";

function Ring({ pct, color = "var(--brand-500)", label, sub }) {
  const r = 54, c = 2 * Math.PI * r;
  return (
    <div className="ring-wrap" style={{ width: 140, height: 140 }}>
      <svg width="140" height="140">
        <circle cx="70" cy="70" r={r} fill="none" stroke="var(--surface-3)" strokeWidth="12" />
        <circle
          cx="70" cy="70" r={r} fill="none" stroke={color} strokeWidth="12" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c - (c * pct) / 100}
          transform="rotate(-90 70 70)" style={{ transition: "stroke-dashoffset .9s var(--ease)" }}
        />
      </svg>
      <div className="ring-label">
        <div className="rl-val">{label}</div>
        <div className="rl-sub">{sub}</div>
      </div>
    </div>
  );
}

export default function Progress() {
  const [stats, setStats] = useState(getStats());
  useEffect(() => {
    const h = () => setStats(getStats());
    window.addEventListener("asa-stats-updated", h);
    return () => window.removeEventListener("asa-stats-updated", h);
  }, []);

  const acc = accuracy(stats);
  const { level, pct } = levelInfo(stats.xp);

  // last 14 days streak grid
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    days.push({ d, on: stats.studyDays.includes(d), label: new Date(d).getDate() });
  }

  const breakdown = [
    { icon: MessageSquareText, label: "Chat messages", value: stats.chatMessages, color: "#6366f1" },
    { icon: Brain, label: "Quizzes taken", value: stats.quizzesTaken, color: "#10b981" },
    { icon: Layers, label: "Flashcards studied", value: stats.flashcardsStudied, color: "#ec4899" },
    { icon: Zap, label: "Questions answered", value: stats.questionsAnswered, color: "#f59e0b" },
  ];

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">Study Progress</h1>
        <p className="page-sub">Track your momentum, accuracy and study streak over time.</p>
      </div>

      <div className="stat-grid stagger" style={{ marginBottom: 16 }}>
        <div className="card stat-card"><div className="stat-icon bg-amber"><Flame size={22} /></div><div className="stat-value">{stats.streak}</div><div className="stat-label">Day streak</div></div>
        <div className="card stat-card"><div className="stat-icon bg-emerald"><Target size={22} /></div><div className="stat-value">{acc}%</div><div className="stat-label">Quiz accuracy</div></div>
        <div className="card stat-card"><div className="stat-icon bg-indigo"><Trophy size={22} /></div><div className="stat-value">Lv {level}</div><div className="stat-label">Current level</div></div>
        <div className="card stat-card"><div className="stat-icon bg-pink"><Zap size={22} /></div><div className="stat-value">{stats.xp}</div><div className="stat-label">Total XP</div></div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="section-h"><h3>This level</h3><span style={{ fontSize: ".82rem", color: "var(--muted)" }}>{pct}/100 XP</span></div>
          <div style={{ display: "flex", gap: 28, alignItems: "center", flexWrap: "wrap" }}>
            <Ring pct={pct} label={`${pct}%`} sub={`Level ${level}`} />
            <div style={{ flex: 1, minWidth: 180 }}>
              <p style={{ color: "var(--muted)", fontSize: ".9rem", lineHeight: 1.6, marginBottom: 14 }}>
                You're <strong style={{ color: "var(--text)" }}>{100 - pct} XP</strong> away from reaching level {level + 1}. Keep studying to level up!
              </p>
              <div className="progress-bar"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="section-h"><h3>Accuracy</h3></div>
          <div style={{ display: "grid", placeItems: "center" }}>
            <Ring pct={acc} color="#10b981" label={`${acc}%`} sub={`${stats.correctAnswers}/${stats.questionsAnswered}`} />
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="section-h"><h3>Last 14 days</h3><span style={{ fontSize: ".82rem", color: "var(--muted)" }}>{stats.studyDays.length} active days</span></div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(14, 1fr)", gap: 8 }}>
          {days.map((d) => (
            <div key={d.d} className={`streak-day ${d.on ? "on" : ""}`} title={d.d}>{d.label}</div>
          ))}
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="section-h"><h3>Activity breakdown</h3></div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {breakdown.map((b) => {
            const max = Math.max(...breakdown.map((x) => x.value), 1);
            return (
              <div key={b.label}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <b.icon size={16} style={{ color: b.color }} />
                  <span style={{ fontSize: ".88rem", fontWeight: 500 }}>{b.label}</span>
                  <span style={{ marginLeft: "auto", fontWeight: 700 }}>{b.value}</span>
                </div>
                <div className="progress-bar"><div className="progress-fill" style={{ width: `${(b.value / max) * 100}%`, background: b.color }} /></div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
