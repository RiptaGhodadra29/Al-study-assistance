import React, { useState } from "react";
import { Layers, Zap, ChevronLeft, ChevronRight, RotateCw, X, FileText, LayoutGrid, Square } from "lucide-react";
import { recordFlashcards } from "../lib/stats";

const API = "http://localhost:8000";

export default function Flashcards({ selectedNote, setTab }) {
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState({});
  const [loading, setLoading] = useState(false);
  const [numCards, setNumCards] = useState(8);
  const [current, setCurrent] = useState(0);
  const [mode, setMode] = useState("grid");
  const [error, setError] = useState(null);

  const generate = async () => {
    if (!selectedNote) { setError("Select a document first."); return; }
    setLoading(true); setFlipped({}); setCurrent(0); setError(null);
    try {
      const res = await fetch(`${API}/flashcards`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note_id: selectedNote.id, num_cards: numCards }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail);
      setCards(data.flashcards);
      recordFlashcards(data.flashcards.length);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleFlip = (i) => setFlipped((f) => ({ ...f, [i]: !f[i] }));

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">Flashcards</h1>
        <p className="page-sub">Active recall made beautiful. Flip through AI-generated cards from your notes.</p>
        {selectedNote && <span className="active-chip"><FileText size={13} /> {selectedNote.filename}</span>}
      </div>

      <div className="controls">
        <div className="field">Cards
          <select value={numCards} onChange={(e) => setNumCards(Number(e.target.value))}>
            {[5, 8, 10, 15].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <div className="seg">
          <button className={mode === "grid" ? "active" : ""} onClick={() => setMode("grid")}><LayoutGrid size={14} style={{ verticalAlign: "-2px", marginRight: 5 }} />Grid</button>
          <button className={mode === "stack" ? "active" : ""} onClick={() => setMode("stack")}><Square size={14} style={{ verticalAlign: "-2px", marginRight: 5 }} />Focus</button>
        </div>
        <button className="btn btn-primary" onClick={generate} disabled={loading}>
          <Zap size={16} /> {loading ? "Generating…" : "Generate cards"}
        </button>
      </div>

      {error && <div className="alert error"><X size={16} /> {error}</div>}

      {loading && <div className="loader"><div className="spinner" /> AI is building your flashcards — this can take 30–60 seconds.</div>}

      {!loading && cards.length === 0 && (
        <div className="card empty">
          <div className="empty-icon"><Layers size={30} /></div>
          <h3>No flashcards yet</h3>
          <p>{selectedNote ? "Click “Generate cards” to create flashcards from your document." : "Select a document first, then generate flashcards."}</p>
          {!selectedNote && <button className="btn btn-primary btn-sm" onClick={() => setTab?.("upload")}>Choose a document</button>}
        </div>
      )}

      {cards.length > 0 && mode === "grid" && (
        <div className="cards-grid">
          {cards.map((card, i) => (
            <div key={i} className={`flip ${flipped[i] ? "flipped" : ""}`} onClick={() => toggleFlip(i)} style={{ animationDelay: `${i * 0.04}s` }}>
              <div className="flip-inner">
                <div className="face front">
                  <div className="face-label">Question</div>
                  <div className="face-text">{card.front}</div>
                  <div className="face-hint"><RotateCw size={12} /> tap to flip</div>
                </div>
                <div className="face back">
                  <div className="face-label">Answer</div>
                  <div className="face-text">{card.back}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {cards.length > 0 && mode === "stack" && (
        <div className="stack">
          <div className="stack-card" onClick={() => toggleFlip(current)}>
            <div className="flip-inner" style={{ transform: flipped[current] ? "rotateY(180deg)" : "none", transformStyle: "preserve-3d" }}>
              <div className="face front">
                <div className="face-label">Question · tap to flip</div>
                <div className="face-text lg">{cards[current].front}</div>
              </div>
              <div className="face back">
                <div className="face-label">Answer · tap to flip</div>
                <div className="face-text lg">{cards[current].back}</div>
              </div>
            </div>
          </div>
          <div className="stack-nav">
            <button className="nav-circle" onClick={() => { setCurrent((c) => Math.max(0, c - 1)); }} disabled={current === 0}><ChevronLeft size={20} /></button>
            <span className="pos">{current + 1} / {cards.length}</span>
            <button className="nav-circle" onClick={() => { setCurrent((c) => Math.min(cards.length - 1, c + 1)); }} disabled={current === cards.length - 1}><ChevronRight size={20} /></button>
          </div>
        </div>
      )}
    </div>
  );
}
