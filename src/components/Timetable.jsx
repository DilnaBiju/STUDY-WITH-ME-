import React, { useState, useEffect } from 'react';
import './Timetable.css';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const HOURS = Array.from({ length: 16 }, (_, i) => i + 6); // 6am – 9pm
const COLORS = [
  { label: '🌸 Pink',    bg: '#ffd6e0', border: '#ff9eb5', text: '#c04070' },
  { label: '💜 Lavender',bg: '#ede8ff', border: '#c9b8ff', text: '#6050c0' },
  { label: '🍃 Mint',    bg: '#d4f5e9', border: '#98e4c8', text: '#2d8060' },
  { label: '🍑 Peach',   bg: '#ffe8d6', border: '#ffb997', text: '#b06030' },
  { label: '💙 Sky',     bg: '#d4f0ff', border: '#93d7f7', text: '#2060a0' },
  { label: '⭐ Yellow',  bg: '#fff5b0', border: '#ffe066', text: '#806000' },
];

function pad(n) { return String(n).padStart(2, '0'); }
function fmt(h) { const ampm = h >= 12 ? 'PM' : 'AM'; return `${h > 12 ? h - 12 : h || 12}:00 ${ampm}`; }
function genId() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }

export default function Timetable({ addToast }) {
  const [entries, setEntries] = useState(() => {
    try { return JSON.parse(localStorage.getItem('swm-timetable') || '[]'); } catch { return []; }
  });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ day: 'Monday', startH: 9, endH: 10, subject: '', color: 0, note: '' });
  const [viewDay, setViewDay] = useState(DAYS[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1]);
  const [editId, setEditId] = useState(null);

  useEffect(() => { localStorage.setItem('swm-timetable', JSON.stringify(entries)); }, [entries]);

  const handleSubmit = () => {
    if (!form.subject.trim()) { addToast('Add a subject name! 📚', '❗'); return; }
    if (form.startH >= form.endH) { addToast('End time must be after start time!', '⚠️'); return; }
    if (editId) {
      setEntries(e => e.map(x => x.id === editId ? { ...x, ...form } : x));
      addToast('Class updated! 📅', '✅');
      setEditId(null);
    } else {
      setEntries(e => [...e, { id: genId(), ...form }]);
      addToast('Class added to timetable! 🎓', '📅');
    }
    setShowForm(false);
    setForm({ day: 'Monday', startH: 9, endH: 10, subject: '', color: 0, note: '' });
  };

  const deleteEntry = (id) => {
    setEntries(e => e.filter(x => x.id !== id));
    addToast('Entry removed! 🗑️', '🗑️');
  };

  const startEdit = (entry) => {
    setForm({ day: entry.day, startH: entry.startH, endH: entry.endH, subject: entry.subject, color: entry.color, note: entry.note || '' });
    setEditId(entry.id);
    setShowForm(true);
  };

  const todayEntries = entries.filter(e => e.day === viewDay).sort((a, b) => a.startH - b.startH);
  const weekEntries  = entries;

  return (
    <div className="timetable-page">
      <div className="page-header">
        <h2>📅 Timetable Corner</h2>
        <p>Organize your weekly class schedule beautifully!</p>
      </div>

      <div className="timetable-layout">
        {/* Left: Day Picker + Today's Schedule */}
        <div className="timetable-left">
          <div className="day-picker">
            {DAYS.map(d => (
              <button
                key={d}
                className={`day-btn${viewDay === d ? ' active' : ''}`}
                onClick={() => setViewDay(d)}
              >
                <span className="day-short">{d.slice(0, 3)}</span>
                <span className="day-count">{entries.filter(e => e.day === d).length}</span>
              </button>
            ))}
          </div>

          <div className="card day-schedule-card">
            <div className="day-schedule-header">
              <h3>{viewDay}'s Classes</h3>
              <span className="badge badge-lavender">{todayEntries.length} classes</span>
            </div>

            {todayEntries.length === 0 ? (
              <div className="empty-state" style={{ padding: '2rem' }}>
                <span className="empty-emoji">😴</span>
                <p>No classes! Free day!</p>
              </div>
            ) : (
              <div className="day-classes">
                {todayEntries.map(entry => {
                  const c = COLORS[entry.color];
                  return (
                    <div
                      key={entry.id}
                      className="class-block"
                      style={{ borderColor: c.border, '--c-text': c.text }}
                    >
                      <div className="class-time">{fmt(entry.startH)} – {fmt(entry.endH)}</div>
                      <div className="class-name" style={{ color: c.text }}>{entry.subject}</div>
                      {entry.note && <div className="class-note">{entry.note}</div>}
                      <div className="class-actions">
                        <button className="btn-icon btn" style={{ fontSize: '0.8rem', background: c.border, border: 'none', color: 'white' }} onClick={() => startEdit(entry)}>✏️</button>
                        <button className="btn-icon btn btn-danger" style={{ fontSize: '0.8rem' }} onClick={() => deleteEntry(entry.id)}>🗑️</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <button
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '1rem' }}
              onClick={() => { setShowForm(true); setForm(f => ({ ...f, day: viewDay })); }}
            >
              + Add Class
            </button>
          </div>
        </div>

        {/* Right: Weekly Grid Overview */}
        <div className="timetable-right">
          <div className="card">
            <h3 className="card-title">📊 Weekly Overview</h3>
            <div className="week-grid">
              <div className="week-grid-header">
                <div className="hour-col" />
                {DAYS.map(d => <div key={d} className="day-header">{d.slice(0, 3)}</div>)}
              </div>
              {HOURS.map(h => (
                <div key={h} className="week-row">
                  <div className="hour-label">{fmt(h)}</div>
                  {DAYS.map(d => {
                    const slot = weekEntries.find(e => e.day === d && e.startH <= h && e.endH > h);
                    const c = slot ? COLORS[slot.color] : null;
                    return (
                      <div
                        key={d}
                        className="week-cell"
                        style={slot ? { background: c.bg, borderColor: c.border } : {}}
                      >
                        {slot && slot.startH === h ? (
                          <span style={{ color: c.text, fontSize: '0.7rem', fontWeight: 700 }}>{slot.subject}</span>
                        ) : slot ? (
                          <span style={{ background: c.border, display: 'block', height: '100%', borderRadius: 4 }} />
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-card card" onClick={e => e.stopPropagation()}>
            <h3 className="card-title">{editId ? '✏️ Edit Class' : '+ Add a Class'}</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>📚 Subject</label>
                <input type="text" placeholder="e.g. Mathematics" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>📅 Day</label>
                <select value={form.day} onChange={e => setForm(f => ({ ...f, day: e.target.value }))}>
                  {DAYS.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>⏰ Start Time</label>
                <select value={form.startH} onChange={e => setForm(f => ({ ...f, startH: +e.target.value }))}>
                  {HOURS.map(h => <option key={h} value={h}>{fmt(h)}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>⏰ End Time</label>
                <select value={form.endH} onChange={e => setForm(f => ({ ...f, endH: +e.target.value }))}>
                  {HOURS.map(h => <option key={h} value={h}>{fmt(h)}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>📝 Note (optional)</label>
                <input type="text" placeholder="Room, teacher, notes..." value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>🎨 Color</label>
                <div className="color-picker">
                  {COLORS.map((c, i) => (
                    <button
                      key={i}
                      className={`color-swatch${form.color === i ? ' selected' : ''}`}
                      style={{ background: c.bg, borderColor: c.border }}
                      onClick={() => setForm(f => ({ ...f, color: i }))}
                      title={c.label}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => { setShowForm(false); setEditId(null); }}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit}>{editId ? '💾 Save Changes' : '✨ Add Class'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
