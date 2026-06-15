// Lightweight client-side stats + activity store (localStorage backed).
// Tracks study progress since the backend has no progress endpoints.

const KEY = "asa_stats_v1";

const defaultStats = {
  quizzesTaken: 0,
  questionsAnswered: 0,
  correctAnswers: 0,
  flashcardsStudied: 0,
  chatMessages: 0,
  pdfsUploaded: 0,
  xp: 0,
  lastStudyDate: null,
  streak: 0,
  studyDays: [], // ISO date strings
  activity: [], // { type, title, ts }
};

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function getStats() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...defaultStats, ...JSON.parse(raw) } : { ...defaultStats };
  } catch {
    return { ...defaultStats };
  }
}

function save(s) {
  localStorage.setItem(KEY, JSON.stringify(s));
  window.dispatchEvent(new Event("asa-stats-updated"));
  return s;
}

function touchStreak(s) {
  const today = todayISO();
  if (s.lastStudyDate === today) return s;
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  s.streak = s.lastStudyDate === yesterday ? (s.streak || 0) + 1 : 1;
  s.lastStudyDate = today;
  if (!s.studyDays.includes(today)) s.studyDays.push(today);
  s.studyDays = s.studyDays.slice(-60);
  return s;
}

function pushActivity(s, type, title) {
  s.activity.unshift({ type, title, ts: Date.now() });
  s.activity = s.activity.slice(0, 12);
  return s;
}

export function recordUpload(name) {
  const s = getStats();
  s.pdfsUploaded += 1;
  s.xp += 10;
  touchStreak(s);
  pushActivity(s, "upload", `Uploaded ${name}`);
  return save(s);
}

export function recordChat() {
  const s = getStats();
  s.chatMessages += 1;
  s.xp += 2;
  touchStreak(s);
  return save(s);
}

export function recordQuiz(correct, total) {
  const s = getStats();
  s.quizzesTaken += 1;
  s.questionsAnswered += total;
  s.correctAnswers += correct;
  s.xp += correct * 5;
  touchStreak(s);
  pushActivity(s, "quiz", `Scored ${correct}/${total} on a quiz`);
  return save(s);
}

export function recordFlashcards(count) {
  const s = getStats();
  s.flashcardsStudied += count;
  s.xp += count;
  touchStreak(s);
  pushActivity(s, "flashcards", `Studied ${count} flashcards`);
  return save(s);
}

export function accuracy(s) {
  return s.questionsAnswered ? Math.round((s.correctAnswers / s.questionsAnswered) * 100) : 0;
}

export function levelInfo(xp) {
  const level = Math.floor(xp / 100) + 1;
  const into = xp % 100;
  return { level, into, pct: into };
}
