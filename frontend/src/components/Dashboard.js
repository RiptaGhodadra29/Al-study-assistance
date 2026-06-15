import React, { useEffect, useState } from "react";
import {
  FileText, Brain, Layers, Flame, MessageSquareText, Upload as UploadIcon,
  ArrowRight, Clock, Target, Sparkles, TrendingUp,
} from "lucide-react";
import { getStats, accuracy, levelInfo } from "../lib/stats";

const ICONS = { upload: UploadIcon, quiz: Brain, flashcards: Layers, chat: MessageSquareText };

function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export default function Dashboard({ setTab, notes, selectedNote }) {
  const [stats, setStats] = useState(getStats());
  useEffect(() => {
    const h = () => setStats(getStats());
    window.addEventListener("asa-stats-updated", h);
    return () => window.removeEventListener("asa-stats-updated", h);
  }, []);

  const acc = accuracy(stats);
  const { level, pct } = levelInfo(stats.xp);

  const cards = [
    { icon: FileText, cls: "bg-indigo", value: notes.length, label: "Documents", trend: `${stats.pdfsUploaded} uploaded` },
    { icon: Brain, cls: "bg-emerald", value: stats.quizzesTaken, label: "Quizzes taken", trend: `${acc}% accuracy` },
    { icon: Layers, cls: "bg-pink", value: stats.flashcardsStudied, label: "Flashcards", trend: "active recall" },
    { icon: Flame, cls: "bg-amber", value: `${stats.streak}🔥`, label: "Day streak", trend: `Level ${level}` },
  ];

  const quick = [
    { icon: MessageSquareText, bg: "linear-gradient(135deg,#6366f1,#8b5cf6)", title: "Ask the AI", desc: "Chat with your notes", to: "chat" },
    { icon: UploadIcon, bg: "linear-gradient(135deg,#ef4444,#f97316)", title: "Upload a PDF", desc: "Add new material", to: "upload" },
    { icon: Brain, bg: "linear-gradient(135deg,#10b981,#22d3ee)", title: "Generate quiz", desc: "Test your knowledge", to: "quiz" },
    { icon: Layers, bg: "linear-gradient(135deg,#ec4899,#d946ef)", title: "Make flashcards", desc: "Practice recall", to: "flashcards" },
  ];

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">Good to see you 👋</h1>
        <p className="page-sub">
          {selectedNote ? <>Currently studying <strong>{selectedNote.filename}</strong></> : "Pick up where you left off, or start something new."}
        </p>
      </div>

      <div className="stat-grid stagger">
        {cards.map((c) => (
          <div key={c.label} className="card card-hover stat-card">
            <div className={`stat-icon ${c.cls}`}><c.icon size={22} /></div>
            <div className="stat-value">{c.value}</div>
            <div className="stat-label">{c.label}</div>
            <div className="stat-trend"><TrendingUp size={13} /> {c.trend}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="section-h"><h3>Quick actions</h3></div>
          <div className="quick-grid">
            {quick.map((q) => (
              <button key={q.to} className="quick-tile" onClick={() => setTab(q.to)}>
                <div className="qt-icon" style={{ background: q.bg }}><q.icon size={20} /></div>
                <div>
                  <h4>{q.title}</h4>
                  <p>{q.desc}</p>
                </div>
                <ArrowRight size={16} style={{ marginLeft: "auto", color: "var(--faint)" }} />
              </button>
            ))}
          </div>

          <div className="card" style={{ marginTop: 16, background: "var(--surface-2)" }}>
            <div className="section-h" style={{ marginBottom: 12 }}>
              <h3 style={{ fontSize: "1rem" }}><Target size={16} style={{ verticalAlign: "-3px" }} /> Level {level} progress</h3>
              <span style={{ fontSize: ".8rem", color: "var(--muted)" }}>{stats.xp} XP</span>
            </div>
            <div className="progress-bar"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
            <p style={{ fontSize: ".78rem", color: "var(--muted)", marginTop: 8 }}>{100 - pct} XP to level {level + 1}</p>
          </div>
        </div>

        <div className="card">
          <div className="section-h"><h3>Recent activity</h3></div>
          {stats.activity.length === 0 ? (
            <div className="empty" style={{ padding: "30px 10px" }}>
              <div className="empty-icon"><Sparkles size={28} /></div>
              <h3 style={{ fontSize: "1rem" }}>No activity yet</h3>
              <p style={{ fontSize: ".85rem" }}>Upload a document or take a quiz to get started.</p>
              <button className="btn btn-primary btn-sm" onClick={() => setTab("upload")}>Upload your first PDF</button>
            </div>
          ) : (
            stats.activity.map((a, i) => {
              const Ic = ICONS[a.type] || Sparkles;
              return (
                <div key={i} className="activity-item">
                  <div className="activity-dot"><Ic size={16} /></div>
                  <div className="a-title">{a.title}</div>
                  <div className="a-time"><Clock size={11} style={{ verticalAlign: "-1px" }} /> {timeAgo(a.ts)}</div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
