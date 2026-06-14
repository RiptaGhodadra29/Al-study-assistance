import React, { useState, useRef } from "react";
import { UploadCloud, FileText, Check, Trash2, CheckCircle2, AlertCircle } from "lucide-react";
import { recordUpload } from "../lib/stats";

const API = "http://localhost:8000";

export default function Upload({ onUpload, notes, onSelectNote, selectedNote, onDeleteNote }) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState(null);
  const fileRef = useRef();

  const handleFile = async (file) => {
    if (!file || !file.name.toLowerCase().endsWith(".pdf")) {
      setMessage({ type: "error", text: "Please upload a PDF file." });
      return;
    }
    setUploading(true);
    setMessage(null);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch(`${API}/upload`, { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Upload failed");
      setMessage({ type: "success", text: data.message });
      recordUpload(file.name);
      onUpload();
    } catch (e) {
      setMessage({ type: "error", text: e.message });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">Documents</h1>
        <p className="page-sub">Upload PDFs to chat with them, generate quizzes and build flashcards.</p>
      </div>

      <div
        className={`dropzone ${dragging ? "drag" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]); }}
        onClick={() => fileRef.current.click()}
      >
        <div className="dz-icon">{uploading ? <div className="spinner" style={{ borderTopColor: "#fff", borderColor: "rgba(255,255,255,.3)" }} /> : <UploadCloud size={32} />}</div>
        <h3>{uploading ? "Uploading & parsing…" : "Drag & drop your PDF here"}</h3>
        <p>{uploading ? "This will only take a moment" : "or click to browse from your device"}</p>
        <div className="dz-hint">PDF only · up to 10MB</div>
        <input ref={fileRef} type="file" accept=".pdf" hidden onChange={(e) => handleFile(e.target.files[0])} />
      </div>

      {message && (
        <div className={`alert ${message.type}`}>
          {message.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          {message.text}
        </div>
      )}

      <div className="section-h" style={{ margin: "30px 0 16px" }}>
        <h3>Your library {notes.length > 0 && <span style={{ color: "var(--muted)", fontWeight: 500 }}>({notes.length})</span>}</h3>
      </div>

      {notes.length === 0 ? (
        <div className="card empty">
          <div className="empty-icon"><FileText size={30} /></div>
          <h3>No documents yet</h3>
          <p>Upload your first PDF above to start chatting, quizzing and creating flashcards.</p>
        </div>
      ) : (
        <div className="file-list">
          {notes.map((note) => {
            const active = selectedNote?.id === note.id;
            return (
              <div key={note.id} className={`file-row ${active ? "selected" : ""}`} onClick={() => onSelectNote(note)}>
                <div className="file-icon"><FileText size={20} /></div>
                <div style={{ minWidth: 0 }}>
                  <div className="file-name" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{note.filename}</div>
                  <div className="file-meta">Added {new Date(note.uploaded_at).toLocaleDateString()}</div>
                </div>
                {active && <span className="file-check"><Check size={16} /> Active</span>}
                <button className="del-btn" style={{ marginLeft: active ? 8 : "auto" }} title="Delete"
                  onClick={(e) => { e.stopPropagation(); onDeleteNote(note.id); }}>
                  <Trash2 size={16} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
