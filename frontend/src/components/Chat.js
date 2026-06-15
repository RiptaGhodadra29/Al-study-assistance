import React, { useState, useRef, useEffect } from "react";
import { Bot, User, Send, Sparkles, FileText, MessageSquareText } from "lucide-react";
import { recordChat } from "../lib/stats";

const API = "http://localhost:8000";
const SUGGESTIONS = [
  "Explain the main concept simply",
  "Summarize the key points",
  "What's the most important takeaway?",
  "Quiz me on this material",
];

export default function Chat({ selectedNote, setTab }) {
  const [messages, setMessages] = useState([
    { role: "ai", text: "Hi! I'm your AI study partner. Select a document and ask me anything — I can explain concepts, summarize sections, or answer specific questions." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef();
  const taRef = useRef();

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  const autoGrow = (el) => { if (!el) return; el.style.height = "auto"; el.style.height = Math.min(el.scrollHeight, 140) + "px"; };

  const send = async () => {
    if (!input.trim()) return;
    if (!selectedNote) {
      setMessages((m) => [...m, { role: "ai", text: "Please select a document from the Documents tab first, then I can answer questions about it." }]);
      return;
    }
    const question = input.trim();
    setInput("");
    if (taRef.current) taRef.current.style.height = "auto";
    setMessages((m) => [...m, { role: "user", text: question }]);
    setLoading(true);
    recordChat();
    try {
      const res = await fetch(`${API}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note_id: selectedNote.id, question }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Error");
      setMessages((m) => [...m, { role: "ai", text: data.answer }]);
    } catch (e) {
      setMessages((m) => [...m, { role: "ai", text: `Sorry, something went wrong: ${e.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-shell">
      <div className="chat-head">
        <div className="ch-avatar"><Bot size={20} /></div>
        <div style={{ minWidth: 0 }}>
          <h3>AI Study Assistant</h3>
          <p style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {selectedNote ? <><FileText size={11} style={{ verticalAlign: "-1px" }} /> {selectedNote.filename}</> : "No document selected"}
          </p>
        </div>
      </div>

      <div className="chat-scroll">
        <div className="chat-scroll-inner">
          {messages.map((msg, i) => (
            <div key={i} className={`bubble-row ${msg.role}`}>
              <div className={`b-avatar ${msg.role}`}>{msg.role === "ai" ? <Bot size={18} /> : <User size={18} />}</div>
              <div className={`bubble ${msg.role}`}>{msg.text}</div>
            </div>
          ))}
          {loading && (
            <div className="bubble-row ai">
              <div className="b-avatar ai"><Bot size={18} /></div>
              <div className="bubble ai typing"><span /><span /><span /></div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      <div className="chat-foot">
        <div className="chat-foot-inner">
          {!selectedNote && (
            <div style={{ marginBottom: 12, display: "flex", alignItems: "center", gap: 10, fontSize: ".85rem", color: "var(--muted)" }}>
              <MessageSquareText size={15} /> Select a document to start —
              <button className="chip" onClick={() => setTab?.("upload")} style={{ marginLeft: 2 }}>Go to Documents</button>
            </div>
          )}
          <div className="composer">
            <textarea
              ref={taRef}
              value={input}
              rows={1}
              onChange={(e) => { setInput(e.target.value); autoGrow(e.target); }}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
              placeholder={selectedNote ? "Ask anything about your document…" : "Select a document first…"}
              disabled={loading}
            />
            <button className="send-btn" onClick={send} disabled={loading || !input.trim()}><Send size={18} /></button>
          </div>
          <div className="chips">
            {SUGGESTIONS.map((s) => (
              <button key={s} className="chip" onClick={() => setInput(s)}><Sparkles size={12} style={{ verticalAlign: "-1px", marginRight: 5 }} />{s}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
