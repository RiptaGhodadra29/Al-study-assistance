import React from "react";
import { Menu, Search, Sun, Moon, Bell, FileText } from "lucide-react";

const TITLES = {
  dashboard: "Dashboard",
  chat: "AI Chat Assistant",
  upload: "Documents",
  quiz: "Quiz Generator",
  flashcards: "Flashcards",
  progress: "Study Progress",
};

export default function Topbar({ tab, onMenu, theme, onToggleTheme, status, selectedNote }) {
  const apiOk = status?.api === "running";
  return (
    <header className="topbar">
      <button className="menu-btn" onClick={onMenu} aria-label="Open menu"><Menu size={20} /></button>
      <div className="topbar-title">{TITLES[tab] || "StudyAI"}</div>
      <div className="topbar-spacer" />

      <div className="search-pill" role="button">
        <Search size={15} /> Search… <kbd>⌘K</kbd>
      </div>

      {selectedNote && (
        <div className="pill-status" title={selectedNote.filename}>
          <FileText size={14} />
          <span style={{ maxWidth: 130, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {selectedNote.filename}
          </span>
        </div>
      )}

      <div className="pill-status">
        <span className={`dot ${apiOk ? "green" : "red"}`} />
        {apiOk ? "Online" : "Offline"}
      </div>

      <button className="icon-btn" onClick={onToggleTheme} aria-label="Toggle theme">
        {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
      </button>
      <button className="icon-btn" aria-label="Notifications"><Bell size={19} /></button>
      <div className="avatar">JS</div>
    </header>
  );
}
