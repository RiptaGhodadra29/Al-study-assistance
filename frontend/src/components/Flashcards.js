import React, { useState } from "react";

export default function Flashcards({ selectedNote }) {
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState({});
  const [loading, setLoading] = useState(false);
  const [numCards, setNumCards] = useState(8);
  const [current, setCurrent] = useState(0);
  const [mode, setMode] = useState("grid"); // grid | stack

  const generate = async () => {
    if (!selectedNote) { alert("Please select a PDF first!"); return; }
    setLoading(true);
    setFlipped({});
    setCurrent(0);
    try {
      const res = await fetch("http://localhost:8000/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note_id: selectedNote.id, num_cards: numCards })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail);
      setCards(data.flashcards);
    } catch (e) {
      alert(`Error: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const toggleFlip = (i) => setFlipped(f => ({ ...f, [i]: !f[i] }));

  return (
    <div className="flashcards-page">
      <h2 className="section-title">🃏 Flashcards</h2>
      {selectedNote && <div className="active-note">📑 {selectedNote.filename}</div>}

      <div className="quiz-controls">
        <label>Cards:
          <select value={numCards} onChange={(e) => setNumCards(Number(e.target.value))}>
            {[5, 8, 10, 15].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <div className="mode-toggle">
          <button className={mode === "grid" ? "btn-mode active" : "btn-mode"} onClick={() => setMode("grid")}>Grid</button>
          <button className={mode === "stack" ? "btn-mode active" : "btn-mode"} onClick={() => setMode("stack")}>Stack</button>
        </div>
        <button className="btn-primary" onClick={generate} disabled={loading}>
          {loading ? "⏳ Generating..." : "⚡ Generate Cards"}
        </button>
      </div>

      {loading && <div className="loading-msg">🤖 AI is creating your flashcards... this may take 30–60 seconds.</div>}

      {cards.length > 0 && mode === "grid" && (
        <div className="cards-grid">
          {cards.map((card, i) => (
            <div key={i} className={`flash-card ${flipped[i] ? "flipped" : ""}`} onClick={() => toggleFlip(i)}>
              <div className="card-inner">
                <div className="card-front">
                  <div className="card-label">FRONT</div>
                  <div className="card-text">{card.front}</div>
                  <div className="card-hint">Click to reveal</div>
                </div>
                <div className="card-back">
                  <div className="card-label">BACK</div>
                  <div className="card-text">{card.back}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {cards.length > 0 && mode === "stack" && (
        <div className="stack-mode">
          <div className="stack-card" onClick={() => toggleFlip(current)}>
            <div className={`stack-inner ${flipped[current] ? "flipped" : ""}`}>
              <div className="card-front">
                <div className="card-label">FRONT — Click to flip</div>
                <div className="card-text large">{cards[current].front}</div>
              </div>
              <div className="card-back">
                <div className="card-label">BACK — Click to flip</div>
                <div className="card-text large">{cards[current].back}</div>
              </div>
            </div>
          </div>
          <div className="stack-nav">
            <button className="btn-secondary" onClick={() => { setCurrent(c => Math.max(0, c - 1)); setFlipped({}); }} disabled={current === 0}>← Prev</button>
            <span>{current + 1} / {cards.length}</span>
            <button className="btn-secondary" onClick={() => { setCurrent(c => Math.min(cards.length - 1, c + 1)); setFlipped({}); }} disabled={current === cards.length - 1}>Next →</button>
          </div>
        </div>
      )}
    </div>
  );
}
