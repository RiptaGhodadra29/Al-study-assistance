import React, { useState, useEffect } from "react";
import Upload from "./components/Upload";
import Chat from "./components/Chat";
import Quiz from "./components/Quiz";
import Flashcards from "./components/Flashcards";
import "./styles.css";

const TABS = [
  { id: "upload", label: "📂 Upload", icon: "📂" },
  { id: "chat", label: "💬 Chat", icon: "💬" },
  { id: "quiz", label: "🧠 Quiz", icon: "🧠" },
  { id: "flashcards", label: "🃏 Flashcards", icon: "🃏" },
];

export default function App() {
  const [tab, setTab] = useState("upload");
  const [notes, setNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  const [status, setStatus] = useState(null);

  const fetchNotes = async () => {
    try {
      const res = await fetch("http://localhost:8000/notes");
      const data = await res.json();
      setNotes(data.notes || []);
    } catch (e) {
      console.error("Could not fetch notes:", e);
    }
  };

  const fetchStatus = async () => {
    try {
      const res = await fetch("http://localhost:8000/status");
      const data = await res.json();
      setStatus(data);
    } catch (e) {
      setStatus({ api: "offline", ollama: "unknown" });
    }
  };

  useEffect(() => {
    fetchNotes();
    fetchStatus();
  }, []);

  const deleteNote = async (id) => {
    if (!window.confirm("Delete this PDF?")) return;
    await fetch(`http://localhost:8000/notes/${id}`, { method: "DELETE" });
    if (selectedNote?.id === id) setSelectedNote(null);
    fetchNotes();
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <div className="logo">🎓 AI Study Assistant</div>
          <div className="subtitle">Upload PDFs · Chat · Quiz · Flashcards</div>
        </div>
        <div className="header-right">
          {status && (
            <div className="status-indicators">
              <span className={`status-dot ${status.api === "running" ? "green" : "red"}`}>
                API {status.api === "running" ? "✅" : "❌"}
              </span>
              <span className={`status-dot ${status.ollama === "connected" ? "green" : "red"}`}>
                Ollama {status.ollama === "connected" ? "✅" : "❌"}
              </span>
            </div>
          )}
          {selectedNote && (
            <div className="header-pdf">📑 {selectedNote.filename}</div>
          )}
        </div>
      </header>

      <nav className="tab-nav">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`tab-btn ${tab === t.id ? "active" : ""}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main className="app-main">
        {tab === "upload" && (
          <Upload
            notes={notes}
            onUpload={fetchNotes}
            onSelectNote={setSelectedNote}
            selectedNote={selectedNote}
            onDeleteNote={deleteNote}
          />
        )}
        {tab === "chat" && <Chat selectedNote={selectedNote} />}
        {tab === "quiz" && <Quiz selectedNote={selectedNote} />}
        {tab === "flashcards" && <Flashcards selectedNote={selectedNote} />}
      </main>
    </div>
  );
}
