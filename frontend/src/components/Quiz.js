import React, { useState } from "react";

export default function Quiz({ selectedNote }) {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [numQ, setNumQ] = useState(5);
  const [score, setScore] = useState(null);

  const generateQuiz = async () => {
    if (!selectedNote) { alert("Please select a PDF first!"); return; }
    setLoading(true);
    setSubmitted(false);
    setAnswers({});
    setScore(null);
    try {
      const res = await fetch("http://localhost:8000/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note_id: selectedNote.id, num_questions: numQ })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail);
      setQuestions(data.questions);
    } catch (e) {
      alert(`Error: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const submit = () => {
    let correct = 0;
    questions.forEach((q, i) => { if (answers[i] === q.answer) correct++; });
    setScore(correct);
    setSubmitted(true);
  };

  const getOptionClass = (qi, opt) => {
    if (!submitted) return answers[qi] === opt ? "option selected" : "option";
    const q = questions[qi];
    if (opt === q.answer) return "option correct";
    if (answers[qi] === opt && opt !== q.answer) return "option wrong";
    return "option";
  };

  return (
    <div className="quiz-page">
      <h2 className="section-title">🧠 Quiz Generator</h2>
      {selectedNote && <div className="active-note">📑 {selectedNote.filename}</div>}

      <div className="quiz-controls">
        <label>Questions:
          <select value={numQ} onChange={(e) => setNumQ(Number(e.target.value))}>
            {[3, 5, 7, 10].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <button className="btn-primary" onClick={generateQuiz} disabled={loading}>
          {loading ? "⏳ Generating..." : "⚡ Generate Quiz"}
        </button>
      </div>

      {loading && <div className="loading-msg">🤖 AI is creating your quiz... this may take 30–60 seconds.</div>}

      {questions.length > 0 && (
        <>
          <div className="questions-list">
            {questions.map((q, qi) => (
              <div key={qi} className="question-card">
                <div className="q-number">Q{qi + 1}</div>
                <div className="q-text">{q.question}</div>
                <div className="options">
                  {Object.entries(q.options).map(([key, val]) => val && (
                    <button
                      key={key}
                      className={getOptionClass(qi, key)}
                      onClick={() => !submitted && setAnswers(a => ({ ...a, [qi]: key }))}
                    >
                      <span className="opt-key">{key}</span> {val}
                    </button>
                  ))}
                </div>
                {submitted && q.explanation && (
                  <div className="explanation">💡 {q.explanation}</div>
                )}
              </div>
            ))}
          </div>

          {!submitted ? (
            <button className="btn-primary" onClick={submit} disabled={Object.keys(answers).length < questions.length}>
              Submit Answers
            </button>
          ) : (
            <div className="score-card">
              <div className="score-big">{score}/{questions.length}</div>
              <div className="score-label">
                {score === questions.length ? "🎉 Perfect Score!" : score >= questions.length * 0.7 ? "👍 Great job!" : "📚 Keep studying!"}
              </div>
              <button className="btn-secondary" onClick={generateQuiz}>Try Again</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
