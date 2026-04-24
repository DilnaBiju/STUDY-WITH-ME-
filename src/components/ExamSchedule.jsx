import React, { useState, useEffect } from 'react';
import './ExamSchedule.css';

const SUBJECTS = ['📐 Math', '🔬 Science', '📖 English', '🌍 History', '🎨 Art', '💻 Computer', '🎵 Music', '🏃 PE', '📚 Other'];
const DIFFICULTIES = [
  { key: 'easy',   label: '😊 Easy',   color: '#44e5b8', bg: 'rgba(68,229,184,0.12)' },
  { key: 'medium', label: '😐 Medium', color: '#ffd166', bg: 'rgba(255,209,102,0.12)' },
  { key: 'hard',   label: '😤 Hard',   color: '#ff6eb0', bg: 'rgba(255,110,176,0.12)' },
];

function genId() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }

function daysUntil(dateStr) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const exam  = new Date(dateStr);
  return Math.ceil((exam - today) / (1000 * 60 * 60 * 24));
}

function urgencyClass(days) {
  if (days < 0)  return 'past';
  if (days <= 3) return 'urgent';
  if (days <= 7) return 'soon';
  return 'future';
}

function urgencyLabel(days) {
  if (days < 0)  return `📦 ${Math.abs(days)}d ago`;
  if (days === 0) return '🔥 TODAY!';
  if (days === 1) return '⚡ Tomorrow!';
  if (days <= 3) return `🚨 ${days} days!`;
  if (days <= 7) return `⏳ ${days} days`;
  return `📅 ${days} days`;
}

export default function ExamSchedule({ addToast }) {
  const [exams, setExams] = useState(() => {
    try { return JSON.parse(localStorage.getItem('swm-exams') || '[]'); } catch { return []; }
  });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ subject: '📐 Math', date: '', time: '', difficulty: 'medium', topics: '', notes: '' });
  const [editId, setEditId] = useState(null);
  const [filter, setFilter] = useState('upcoming');

  useEffect(() => { localStorage.setItem('swm-exams', JSON.stringify(exams)); }, [exams]);

  const today = new Date().toISOString().slice(0, 10);

  const handleSubmit = () => {
    if (!form.date) { addToast('Pick an exam date! 📅', '❗'); return; }
    if (editId) {
      setExams(e => e.map(x => x.id === editId ? { ...x, ...form } : x));
      addToast('Exam updated! 📝', '✅');
      setEditId(null);
    } else {
      setExams(e => [...e, { id: genId(), ...form, createdAt: new Date().toISOString() }]);
      addToast('Exam added! Study hard! 💪', '📝');
    }
    setShowForm(false);
    setForm({ subject: '📐 Math', date: '', time: '', difficulty: 'medium', topics: '', notes: '' });
  };

  const deleteExam = (id) => {
    setExams(e => e.filter(x => x.id !== id));
    addToast('Exam removed! 🗑️', '🗑️');
  };

  const startEdit = (exam) => {
    setForm({ subject: exam.subject, date: exam.date, time: exam.time || '', difficulty: exam.difficulty, topics: exam.topics || '', notes: exam.notes || '' });
    setEditId(exam.id);
    setShowForm(true);
  };

  const sorted = [...exams].sort((a, b) => new Date(a.date) - new Date(b.date));
  const filtered = sorted.filter(e => {
    const d = daysUntil(e.date);
    if (filter === 'upcoming') return d >= 0;
    if (filter === 'past')     return d < 0;
    if (filter === 'week')     return d >= 0 && d <= 7;
    return true;
  });

  const upcoming = exams.filter(e => daysUntil(e.date) >= 0).length;
  const thisWeek  = exams.filter(e => { const d = daysUntil(e.date); return d >= 0 && d <= 7; }).length;
  const nextUp    = sorted.find(e => daysUntil(e.date) >= 0);

  return (
    <div className="exam-page">
      <div className="page-header">
        <h2>📝 Exam Scheduler</h2>
        <p>Never miss an exam! Plan and track your exam dates!</p>
      </div>

      {/* Summary Banner */}
      <div className="exam-summary-row">
        <div className="exam-stat-card card" style={{ borderTop: '4px solid var(--pink)' }}>
          <div className="exam-stat-emoji">📝</div>
          <div className="exam-stat-value">{upcoming}</div>
          <div className="exam-stat-label">Upcoming Exams</div>
        </div>
        <div className="exam-stat-card card" style={{ borderTop: '4px solid var(--peach)' }}>
          <div className="exam-stat-emoji">🚨</div>
          <div className="exam-stat-value">{thisWeek}</div>
          <div className="exam-stat-label">This Week</div>
        </div>
        <div className="exam-stat-card card" style={{ borderTop: '4px solid var(--lavender)' }}>
          <div className="exam-stat-emoji">⏰</div>
          <div className="exam-stat-value">{nextUp ? `${daysUntil(nextUp.date)}d` : '—'}</div>
          <div className="exam-stat-label">Next Exam In</div>
        </div>
        <div className="exam-stat-card card" style={{ borderTop: '4px solid var(--mint)' }}>
          <div className="exam-stat-emoji">🎓</div>
          <div className="exam-stat-value">{exams.filter(e => daysUntil(e.date) < 0).length}</div>
          <div className="exam-stat-label">Completed</div>
        </div>
      </div>

      {/* Next Exam Banner */}
      {nextUp && (
        <div className="next-exam-banner card">
          <div className="next-exam-content">
            <div>
              <div className="next-label">⭐ Next Exam</div>
              <div className="next-subject">{nextUp.subject}</div>
              <div className="next-date">{new Date(nextUp.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}{nextUp.time && ` at ${nextUp.time}`}</div>
            </div>
            <div className={`countdown-badge urgency-${urgencyClass(daysUntil(nextUp.date))}`}>
              {urgencyLabel(daysUntil(nextUp.date))}
            </div>
          </div>
          {nextUp.topics && (
            <div className="next-topics">📚 Topics: {nextUp.topics}</div>
          )}
        </div>
      )}

      {/* Filters & Add Button */}
      <div className="exam-toolbar">
        <div className="filter-row">
          {[['all','📋 All'], ['upcoming','⏳ Upcoming'], ['week','🚨 This Week'], ['past','📦 Past']].map(([key, label]) => (
            <button key={key} className={`filter-btn${filter === key ? ' active' : ''}`} onClick={() => setFilter(key)}>
              {label}
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ Add Exam</button>
      </div>

      {/* Exam Cards */}
      <div className="exams-grid">
        {filtered.length === 0 && (
          <div className="empty-state" style={{ gridColumn: '1 / -1', padding: '3rem' }}>
            <span className="empty-emoji">📖</span>
            <p>No exams here!</p>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>Enjoy your study break~ 🌸</p>
          </div>
        )}
        {filtered.map(exam => {
          const days = daysUntil(exam.date);
          const diff = DIFFICULTIES.find(d => d.key === exam.difficulty);
          const urg  = urgencyClass(days);
          return (
            <div key={exam.id} className={`exam-card card urgency-card-${urg}`}>
              <div className="exam-card-header">
                <div>
                  <div className="exam-subject">{exam.subject}</div>
                  <div className="exam-date-display">
                    {new Date(exam.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    {exam.time && <span> · {exam.time}</span>}
                  </div>
                </div>
                <div className={`urgency-chip urgency-${urg}`}>{urgencyLabel(days)}</div>
              </div>

              <div className="exam-badges">
                <span className="badge" style={{ background: diff.bg, color: diff.color }}>{diff.label}</span>
              </div>

              {exam.topics && (
                <div className="exam-topics">
                  <span style={{ fontWeight: 700, color: 'var(--text-mid)', fontSize: '0.8rem' }}>📚 Topics:</span>
                  <span>{exam.topics}</span>
                </div>
              )}
              {exam.notes && (
                <div className="exam-notes">💬 {exam.notes}</div>
              )}

              <div className="exam-card-footer">
                {days >= 0 && (
                  <div className="study-plan-hint">
                    💡 Study {Math.ceil(days * 0.6)} sessions
                  </div>
                )}
                <div className="exam-card-actions">
                  <button className="btn btn-outline btn-sm" onClick={() => startEdit(exam)}>✏️ Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => deleteExam(exam.id)}>🗑️</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => { setShowForm(false); setEditId(null); }}>
          <div className="modal-card card" onClick={e => e.stopPropagation()}>
            <h3 className="card-title">{editId ? '✏️ Edit Exam' : '📝 Schedule Exam'}</h3>
            <div className="form-grid">
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>📚 Subject</label>
                <select value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}>
                  {SUBJECTS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>📅 Date</label>
                <input type="date" value={form.date} min={today} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>⏰ Time</label>
                <input type="time" value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>😤 Difficulty</label>
                <div className="difficulty-picker">
                  {DIFFICULTIES.map(d => (
                    <button
                      key={d.key}
                      className={`diff-btn${form.difficulty === d.key ? ' active' : ''}`}
                      style={{ '--dc': d.color, '--dbg': d.bg }}
                      onClick={() => setForm(f => ({ ...f, difficulty: d.key }))}
                    >{d.label}</button>
                  ))}
                </div>
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>📚 Topics to Study</label>
                <input type="text" placeholder="e.g. Algebra, Quadratics, Trigonometry..." value={form.topics} onChange={e => setForm(f => ({ ...f, topics: e.target.value }))} />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>💬 Notes</label>
                <textarea placeholder="Any extra notes about this exam..." value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => { setShowForm(false); setEditId(null); }}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit}>{editId ? '💾 Save' : '✨ Add Exam'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
