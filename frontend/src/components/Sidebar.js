import React from "react";
import {
  LayoutDashboard, MessageSquareText, FileText, Brain,
  Layers, BarChart3, GraduationCap, Sparkles,
} from "lucide-react";

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "chat", label: "AI Chat", icon: MessageSquareText },
  { id: "upload", label: "Documents", icon: FileText },
  { id: "quiz", label: "Quizzes", icon: Brain },
  { id: "flashcards", label: "Flashcards", icon: Layers },
  { id: "progress", label: "Progress", icon: BarChart3 },
];

export default function Sidebar({ tab, setTab, open, onClose, noteCount }) {
  return (
    <aside className={`sidebar ${open ? "open" : ""}`}>
      <div className="brand">
        <div className="brand-mark"><GraduationCap size={20} /></div>
        <div>
          <div className="brand-name">StudyAI</div>
          <div className="brand-tag">Learn smarter</div>
        </div>
      </div>

      <div className="nav-group-label">Workspace</div>
      <nav className="nav">
        {NAV.map((n) => (
          <button
            key={n.id}
            className={`nav-item ${tab === n.id ? "active" : ""}`}
            onClick={() => { setTab(n.id); onClose?.(); }}
          >
            <n.icon size={19} />
            <span>{n.label}</span>
            {n.id === "upload" && noteCount > 0 && <span className="nav-badge">{noteCount}</span>}
          </button>
        ))}
      </nav>

      {/* <div className="sidebar-footer">
        <div className="upgrade-card">
          <h4><Sparkles size={15} style={{ verticalAlign: "-2px" }} /> Go Pro</h4>
          <p>Unlock unlimited uploads, longer documents and priority AI.</p>
          <button>Upgrade plan</button>
        </div>
      </div> */}
    </aside>
  );
}
