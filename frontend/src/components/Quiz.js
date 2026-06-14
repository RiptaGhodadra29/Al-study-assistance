import React, { useState } from "react";
import { Brain, Zap, Check, X, Lightbulb, RotateCcw, FileText } from "lucide-react";
import { recordQuiz } from "../lib/stats";

const API = "http://localhost:8000";

export default function Quiz({ selectedNote, setTab }) {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [numQ, setNumQ] = useState(5);
  const [score, setScore] = useState(null);
  const [error, setError] = useState(null);

  const generateQuiz = async () => {
    if (!selectedNote) { setError("Select a document first."); return; }
    setLoading(true); setSubmitted(false); setAnswers({}); setScore(null); setError(null);
    try {
      const res = await fetch(`${API}/quiz`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note_id: selectedNote.id, num_questions: numQ }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail);
      setQuestions(data.questions);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const submit = () => {
    let correct = 0;
    questions.forEach((q, i) => { if (answers[i] === q.answer) correct++; });
    setScore(correct);
    setSubmitted(true);
    recordQuiz(correct, questions.length);
  };

  const optClass = (qi, opt) => {
    if (!submitted) return answers[qi] === opt ? "opt selected" : "opt";
    const q = questions[qi];
    if (opt === q.answer) return "opt correct";
    if (answers[qi] === opt && opt !== q.answer) return "opt wrong";
    return "opt";
  };

  const pct = score !== null ? Math.round((score / questions.length) * 100) : 0;

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">Quiz Generator</h1>
        <p className="page-sub">Turn your document into a multiple-choice quiz with instant feedback.</p>
        {selectedNote && <span className="active-chip"><FileText size={13} /> {selectedNote.filename}</span>}
      </div>

      <div className="controls">
        <div className="field">Questions
          <select value={numQ} onChange={(e) => setNumQ(Number(e.target.value))}>
            {[3, 5, 7, 10].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <button className="btn btn-primary" onClick={generateQuiz} disabled={loading}>
          <Zap size={16} /> {loading ? "Generating…" : "Generate quiz"}
        </button>
      </div>

      {error && <div className="alert error"><X size={16} /> {error}</div>}

      {loading && (
        <div className="loader"><div className="spinner" /> AI is crafting your quiz — this can take 30–60 seconds.</div>
      )}

      {!loading && questions.length === 0 && (
        <div className="card empty">
          <div className="empty-icon"><Brain size={30} /></div>
          <h3>No quiz yet</h3>
          <p>{selectedNote ? "Click “Generate quiz” to create questions from your document." : "Select a document first, then generate a quiz."}</p>
          {!selectedNote && <button className="btn btn-primary btn-sm" onClick={() => setTab?.("upload")}>Choose a document</button>}
        </div>
      )}

      {questions.length > 0 && (
        <>
          <div className="q-list">
            {questions.map((q, qi) => (
              <div key={qi} className="q-card" style={{ animationDelay: `${qi * 0.05}s` }}>
                <div className="q-top"><span className="q-num">Q{qi + 1}</span></div>
                <div className="q-text">{q.question}</div>
                <div className="opts">
                  {Object.entries(q.options).map(([key, val]) => val && (
                    <button key={key} className={optClass(qi, key)}
                      onClick={() => !submitted && setAnswers((a) => ({ ...a, [qi]: key }))}>
                      <span className="opt-key">{key}</span>
                      <span>{val}</span>
                      {submitted && key === q.answer && <span className="opt-mark"><Check size={16} /></span>}
                      {submitted && answers[qi] === key && key !== q.answer && <span className="opt-mark"><X size={16} /></span>}
                    </button>
                  ))}
                </div>
                {submitted && q.explanation && (
                  <div className="explain"><Lightbulb size={16} style={{ flexShrink: 0, color: "var(--brand-500)" }} /><span>{q.explanation}</span></div>
                )}
              </div>
            ))}
          </div>

          {!submitted ? (
            <button className="btn btn-primary btn-lg" onClick={submit} disabled={Object.keys(answers).length < questions.length} style={{ width: "100%" }}>
              Submit answers ({Object.keys(answers).length}/{questions.length})
            </button>
          ) : (
            <div className="score-card">
              <div className="score-big">{score}/{questions.length}</div>
              <div className="score-label">
                {pct === 100 ? "🎉 Perfect score! You nailed it." : pct >= 70 ? "👏 Great job — you're getting it!" : "📚 Keep studying — you'll get there."}
              </div>
              <button className="btn btn-ghost" onClick={generateQuiz}><RotateCcw size={16} /> New quiz</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
