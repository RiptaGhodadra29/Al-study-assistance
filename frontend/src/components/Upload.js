import React, { useState, useRef } from "react";

export default function Upload({ onUpload, notes, onSelectNote, selectedNote, onDeleteNote }) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState(null);
  const fileRef = useRef();

  const handleFile = async (file) => {
    if (!file || !file.name.endsWith(".pdf")) {
      setMessage({ type: "error", text: "Please upload a PDF file." });
      return;
    }
    setUploading(true);
    setMessage(null);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch("http://localhost:8000/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Upload failed");
      setMessage({ type: "success", text: `✅ ${data.message}` });
      onUpload();
    } catch (e) {
      setMessage({ type: "error", text: `❌ ${e.message}` });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-page">
      <h2 className="section-title">📂 Upload PDF Notes</h2>

      <div
        className={`drop-zone ${dragging ? "dragging" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]); }}
        onClick={() => fileRef.current.click()}
      >
        <div className="drop-icon">📄</div>
        <p>{uploading ? "Uploading..." : "Drag & drop PDF here, or click to browse"}</p>
        <input ref={fileRef} type="file" accept=".pdf" hidden onChange={(e) => handleFile(e.target.files[0])} />
      </div>

      {message && <div className={`alert ${message.type}`}>{message.text}</div>}

      {notes.length > 0 && (
        <div className="notes-list">
          <h3>📚 Uploaded PDFs</h3>
          {notes.map((note) => (
            <div
              key={note.id}
              className={`note-item ${selectedNote?.id === note.id ? "selected" : ""}`}
              onClick={() => onSelectNote(note)}
            >
              <div className="note-info">
                <span className="note-icon">📑</span>
                <div>
                  <div className="note-name">{note.filename}</div>
                  <div className="note-date">{new Date(note.uploaded_at).toLocaleDateString()}</div>
                </div>
              </div>
              <button
                className="btn-delete"
                onClick={(e) => { e.stopPropagation(); onDeleteNote(note.id); }}
                title="Delete"
              >🗑️</button>
            </div>
          ))}
        </div>
      )}

      {selectedNote && (
        <div className="selected-badge">✅ Active: <strong>{selectedNote.filename}</strong></div>
      )}
    </div>
  );
}
