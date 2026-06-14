import React from "react";
import {
  Sparkles, GraduationCap, MessageSquareText, FileText, Brain,
  Layers, BarChart3, ArrowRight, Sun, Moon, Check,
} from "lucide-react";

const FEATURES = [
  { icon: MessageSquareText, bg: "linear-gradient(135deg,#6366f1,#8b5cf6)", title: "AI Chat Assistant", desc: "Ask anything about your documents and get instant, source-grounded answers in natural language." },
  { icon: FileText, bg: "linear-gradient(135deg,#ef4444,#f97316)", title: "PDF Upload & Parsing", desc: "Drop in lecture slides, papers, or textbooks. We extract and understand the content automatically." },
  { icon: Sparkles, bg: "linear-gradient(135deg,#06b6d4,#3b82f6)", title: "Smart Summaries", desc: "Turn dense notes into crisp, exam-ready summaries that capture every key idea." },
  { icon: Brain, bg: "linear-gradient(135deg,#10b981,#22d3ee)", title: "Quiz Generator", desc: "Auto-generate multiple-choice quizzes with explanations to test what you actually know." },
  { icon: Layers, bg: "linear-gradient(135deg,#ec4899,#d946ef)", title: "Flashcards", desc: "Beautiful, flippable flashcards built from your material for fast active recall." },
  { icon: BarChart3, bg: "linear-gradient(135deg,#f59e0b,#f97316)", title: "Progress Tracking", desc: "Streaks, XP, and accuracy insights that keep you motivated and coming back." },
];

export default function Landing({ onLaunch, theme, onToggleTheme }) {
  return (
    <div className="landing">
      <nav className="lnav glass">
        <div className="brand">
          <div className="brand-mark"><GraduationCap size={20} /></div>
          <div>
            <div className="brand-name">StudyAI</div>
          </div>
        </div>
        <div className="lnav-links">
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <a href="#cta">Pricing</a>
        </div>
        <div className="spacer" />
        <button className="icon-btn" onClick={onToggleTheme} aria-label="Toggle theme">
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button className="btn btn-primary btn-sm" onClick={onLaunch}>
          Launch App <ArrowRight size={16} />
        </button>
      </nav>

      <header className="hero">
        <span className="hero-badge"><Sparkles size={15} className="spark" /> Powered by local AI · Private by design</span>
        <h1>Your personal <span className="grad">AI study partner</span> for everything you learn</h1>
        <p>Upload any PDF and instantly chat, summarize, quiz yourself, and build flashcards. StudyAI turns passive reading into active mastery — so you learn faster and remember longer.</p>
        <div className="hero-cta">
          <button className="btn btn-primary btn-lg" onClick={onLaunch}>Start studying free <ArrowRight size={18} /></button>
          <a className="btn btn-ghost btn-lg" href="#features">See how it works</a>
        </div>
        <div className="hero-proof">No credit card · Runs locally · Loved by 12,000+ students</div>

        <div className="hero-mock">
          <div className="mock-bar">
            <i style={{ background: "#ff5f57" }} /><i style={{ background: "#febc2e" }} /><i style={{ background: "#28c840" }} />
          </div>
          <div className="mock-body">
            <div className="mock-side">
              <div className="ms on" /><div className="ms" /><div className="ms" /><div className="ms" /><div className="ms" />
            </div>
            <div className="mock-main">
              <div className="mc tall" /><div className="mc" /><div className="mc" /><div className="mc" /><div className="mc" />
            </div>
          </div>
        </div>
      </header>

      <section className="lsection" id="features">
        <div className="lsection-head">
          <span className="eyebrow">Everything in one place</span>
          <h2>A complete study toolkit, powered by AI</h2>
          <p>Six tools that work together to take you from "I have a PDF" to "I aced the exam."</p>
        </div>
        <div className="feat-grid stagger">
          {FEATURES.map((f) => (
            <div key={f.title} className="card card-hover feat">
              <div className="feat-ic" style={{ background: f.bg }}><f.icon size={24} /></div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="lsection" id="how">
        <div className="lsection-head">
          <span className="eyebrow">Dead simple</span>
          <h2>From document to mastery in 3 steps</h2>
        </div>
        <div className="feat-grid stagger">
          {[
            { n: "01", t: "Upload your PDF", d: "Drag in notes, slides, or research papers. We parse it in seconds." },
            { n: "02", t: "Let AI do the work", d: "Generate summaries, quizzes, and flashcards — or just start chatting." },
            { n: "03", t: "Track your progress", d: "Build streaks, earn XP, and watch your accuracy climb over time." },
          ].map((s) => (
            <div key={s.n} className="card feat">
              <div className="feat-ic" style={{ background: "var(--brand-grad)" }}>{s.n}</div>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="cta-band" id="cta">
        <h2>Start learning smarter today</h2>
        <p>Join thousands of students using StudyAI to study less and remember more. It's free to get started.</p>
        <button className="btn btn-white btn-lg" onClick={onLaunch}>Launch StudyAI <ArrowRight size={18} /></button>
      </section>

      <footer className="lfooter">
        <div className="brand">
          <div className="brand-mark"><GraduationCap size={18} /></div>
          <div className="brand-name">StudyAI</div>
        </div>
        <span className="spacer" style={{ flex: 1 }} />
        <span><Check size={14} style={{ verticalAlign: "-2px" }} /> Built for learners · {new Date().getFullYear()}</span>
      </footer>
    </div>
  );
}
