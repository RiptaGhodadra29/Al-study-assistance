import React, { useState, useRef, useEffect } from "react";

export default function Chat({ selectedNote }) {
  const [messages, setMessages] = useState([
    { role: "ai", text: "👋 Hi! Upload a PDF and ask me anything about it. I'll explain concepts, summarize sections, or answer specific questions." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    if (!input.trim()) return;
    if (!selectedNote) {
      setMessages(m => [...m, { role: "ai", text: "⚠️ Please select a PDF from the Upload tab first!" }]);
      return;
    }
    const question = input.trim();
    setInput("");
    setMessages(m => [...m, { role: "user", text: question }]);
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note_id: selectedNote.id, question })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Error");
      setMessages(m => [...m, { role: "ai", text: data.answer }]);
    } catch (e) {
      setMessages(m => [...m, { role: "ai", text: `❌ Error: ${e.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-page">
      <h2 className="section-title">💬 Chat with PDF</h2>
      {selectedNote && <div className="active-note">📑 {selectedNote.filename}</div>}

      <div className="chat-window">
        {messages.map((msg, i) => (
          <div key={i} className={`bubble ${msg.role}`}>
            <span className="bubble-icon">{msg.role === "ai" ? "🤖" : "👤"}</span>
            <div className="bubble-text">{msg.text}</div>
          </div>
        ))}
        {loading && (
          <div className="bubble ai">
            <span className="bubble-icon">🤖</span>
            <div className="bubble-text typing">
              <span></span><span></span><span></span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="chat-input-row">
        <input
          className="chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send()}
          placeholder={selectedNote ? "Ask anything about your PDF..." : "Upload a PDF first..."}
          disabled={loading}
        />
        <button className="btn-send" onClick={send} disabled={loading || !input.trim()}>
          {loading ? "..." : "Send ➤"}
        </button>
      </div>

      <div className="suggestions">
        {["Explain the main concept", "Summarize key points", "What is the most important takeaway?"].map(s => (
          <button key={s} className="chip" onClick={() => setInput(s)}>{s}</button>
        ))}
      </div>
    </div>
  );
}
