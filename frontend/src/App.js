import React, { useState, useEffect, useCallback } from "react";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import Landing from "./components/Landing";
import Dashboard from "./components/Dashboard";
import Progress from "./components/Progress";
import Upload from "./components/Upload";
import Chat from "./components/Chat";
import Quiz from "./components/Quiz";
import Flashcards from "./components/Flashcards";
import "./styles.css";

const API = "http://localhost:8000";

export default function App() {
  const [entered, setEntered] = useState(() => localStorage.getItem("asa_entered") === "1");
  const [theme, setTheme] = useState(() => localStorage.getItem("asa_theme") || "dark");
  const [tab, setTab] = useState("dashboard");
  const [notes, setNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  const [status, setStatus] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("asa_theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  const fetchNotes = useCallback(async () => {
    try {
      const res = await fetch(`${API}/notes`);
      const data = await res.json();
      setNotes(data.notes || []);
    } catch (e) {
      console.error("Could not fetch notes:", e);
    }
  }, []);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch(`${API}/status`);
      const data = await res.json();
      setStatus(data);
    } catch {
      setStatus({ api: "offline", ollama: "unknown" });
    }
  }, []);

  useEffect(() => {
    fetchNotes();
    fetchStatus();
    const id = setInterval(fetchStatus, 30000);
    return () => clearInterval(id);
  }, [fetchNotes, fetchStatus]);

  const deleteNote = async (id) => {
    if (!window.confirm("Delete this document?")) return;
    await fetch(`${API}/notes/${id}`, { method: "DELETE" });
    if (selectedNote?.id === id) setSelectedNote(null);
    fetchNotes();
  };

  const enterApp = () => {
    localStorage.setItem("asa_entered", "1");
    setEntered(true);
  };

  if (!entered) {
    return <Landing onLaunch={enterApp} theme={theme} onToggleTheme={toggleTheme} />;
  }

  return (
    <div className="shell">
      <div className={`overlay ${sidebarOpen ? "show" : ""}`} onClick={() => setSidebarOpen(false)} />
      <Sidebar
        tab={tab}
        setTab={setTab}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        noteCount={notes.length}
      />
      <div className="main">
        <Topbar
          tab={tab}
          onMenu={() => setSidebarOpen(true)}
          theme={theme}
          onToggleTheme={toggleTheme}
          status={status}
          selectedNote={selectedNote}
        />

        {tab === "dashboard" && <Dashboard setTab={setTab} notes={notes} selectedNote={selectedNote} />}
        {tab === "upload" && (
          <Upload
            notes={notes}
            onUpload={fetchNotes}
            onSelectNote={setSelectedNote}
            selectedNote={selectedNote}
            onDeleteNote={deleteNote}
          />
        )}
        {tab === "chat" && <Chat selectedNote={selectedNote} setTab={setTab} />}
        {tab === "quiz" && <Quiz selectedNote={selectedNote} setTab={setTab} />}
        {tab === "flashcards" && <Flashcards selectedNote={selectedNote} setTab={setTab} />}
        {tab === "progress" && <Progress />}
      </div>
    </div>
  );
}
