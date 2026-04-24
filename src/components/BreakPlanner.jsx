import React, { useState, useEffect } from 'react';
import './BreakPlanner.css';

const HOBBY_ICONS = ['🎨', '🎵', '📸', '🎮', '🏃', '🧘', '📚', '🍵', '✏️', '🌿', '🎯', '💃', '🧩', '🛁', '😴', '🌸'];

const PRESET_ACTIVITIES = [
  { name: 'Quick Walk', duration: 10, icon: '🚶', category: 'Active', color: 'mint' },
  { name: 'Meditation', duration: 5,  icon: '🧘', category: 'Mindful', color: 'lavender' },
  { name: 'Stretching', duration: 7,  icon: '🤸', category: 'Active', color: 'peach' },
  { name: 'Snack Time', duration: 10, icon: '🍵', category: 'Refresh', color: 'yellow' },
  { name: 'Music Time', duration: 15, icon: '🎵', category: 'Creative', color: 'pink' },
  { name: 'Doodle',     duration: 10, icon: '✏️', category: 'Creative', color: 'sky' },
  { name: 'Hydrate',    duration: 3,  icon: '💧', category: 'Health', color: 'sky' },
  { name: 'Eye Rest',   duration: 5,  icon: '👁️', category: 'Health', color: 'mint' },
];

function genId() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }

export default function BreakPlanner({ addToast }) {
  const [activities, setActivities] = useState(() => {
    try { return JSON.parse(localStorage.getItem('swm-breaks') || '[]'); } catch { return []; }
  });
  const [form, setForm]   = useState({ name: '', duration: 10, icon: '🌸', category: 'Fun', note: '' });
  const [showForm, setShowForm] = useState(false);
  const [activeTimer, setActiveTimer] = useState(null); // { id, timeLeft }
  const [timerInterval, setTimerInterval] = useState(null);
  const [completedBreaks, setCompletedBreaks] = useState(0);
  const [totalRestTime, setTotalRestTime] = useState(0);
  const [selectedDay, setSelectedDay] = useState('');
  const [schedule, setSchedule] = useState(() => {
    try { return JSON.parse(localStorage.getItem('swm-break-schedule') || '[]'); } catch { return []; }
  });

  useEffect(() => { localStorage.setItem('swm-breaks', JSON.stringify(activities)); }, [activities]);
  useEffect(() => { localStorage.setItem('swm-break-schedule', JSON.stringify(schedule)); }, [schedule]);

  function pad(n) { return String(n).padStart(2, '0'); }

  const addActivity = () => {
    if (!form.name.trim()) { addToast('Give your activity a name! 🌸', '❗'); return; }
    setActivities(a => [{ id: genId(), ...form, done: false }, ...a]);
    setShowForm(false);
    setForm({ name: '', duration: 10, icon: '🌸', category: 'Fun', note: '' });
    addToast('Break activity added! 🌸', '✅');
  };

  const addPreset = (preset) => {
    setActivities(a => [{ id: genId(), ...preset, done: false, note: '' }, ...a]);
    addToast(`${preset.icon} ${preset.name} added!`, '✅');
  };

  const toggleDone = (id) => {
    const act = activities.find(a => a.id === id);
    if (!act.done) {
      setCompletedBreaks(c => c + 1);
      setTotalRestTime(t => t + act.duration);
      addToast(`${act.icon} Great break! Feeling refreshed? 🌟`, '🎉');
    }
    setActivities(a => a.map(x => x.id === id ? { ...x, done: !x.done } : x));
  };

  const deleteActivity = (id) => {
    setActivities(a => a.filter(x => x.id !== id));
    addToast('Removed! 🗑️', '🗑️');
  };

  const startTimer = (id, duration) => {
    if (timerInterval) clearInterval(timerInterval);
    const secs = duration * 60;
    setActiveTimer({ id, timeLeft: secs });
    const iv = setInterval(() => {
      setActiveTimer(t => {
        if (!t || t.timeLeft <= 1) {
          clearInterval(iv);
          addToast('⏰ Break time is over! Back to studying!', '🍅');
          return null;
        }
        return { ...t, timeLeft: t.timeLeft - 1 };
      });
    }, 1000);
    setTimerInterval(iv);
    addToast('Break timer started! Relax! 🌸', '⏰');
  };

  const stopTimer = () => {
    if (timerInterval) clearInterval(timerInterval);
    setActiveTimer(null);
    setTimerInterval(null);
  };

  const addToSchedule = () => {
    if (!form.name.trim() || !selectedDay) { addToast('Fill in the name and day! 📅', '❗'); return; }
    setSchedule(s => [...s, { id: genId(), name: form.name, icon: form.icon, day: selectedDay, time: form.time || '10:00' }]);
    addToast('Scheduled to your week! 📅', '✅');
  };

  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const colorClass = { pink: 'badge-pink', lavender: 'badge-lavender', mint: 'badge-mint', peach: 'badge-peach', sky: 'badge-sky', yellow: 'badge-yellow' };

  const totalMin = activities.reduce((acc, a) => acc + a.duration, 0);
  const doneMin  = activities.filter(a => a.done).reduce((acc, a) => acc + a.duration, 0);

  return (
    <div className="break-page">
      <div className="page-header">
        <h2>🌸 Break Time & Hobbies</h2>
        <p>Plan your breaks, protect your energy, and enjoy life!</p>
      </div>

      {/* Active Timer Banner */}
      {activeTimer && (
        <div className="active-timer-banner card">
          <div className="timer-banner-content">
            <div className="timer-banner-info">
              <div className="timer-banner-emoji">
                {activities.find(a => a.id === activeTimer.id)?.icon || '⏰'}
              </div>
              <div>
                <div className="timer-banner-name">
                  {activities.find(a => a.id === activeTimer.id)?.name || 'Break'} Timer
                </div>
                <div className="timer-banner-label">Take it easy~ 🌸</div>
              </div>
            </div>
            <div className="timer-banner-time">
              {pad(Math.floor(activeTimer.timeLeft / 60))}:{pad(activeTimer.timeLeft % 60)}
            </div>
            <button className="btn btn-outline btn-sm" onClick={stopTimer}>⏹ Stop</button>
          </div>
          <div className="progress-bar" style={{ marginTop: '0.75rem' }}>
            <div className="progress-fill" style={{
              width: `${100 - (activeTimer.timeLeft / (activities.find(a => a.id === activeTimer.id)?.duration * 60 || 1)) * 100}%`,
              background: 'linear-gradient(90deg, var(--mint), #6adbaf)'
            }} />
          </div>
        </div>
      )}

      <div className="break-layout">
        {/* Left: Activities */}
        <div className="break-left">
          {/* Stats */}
          <div className="card break-stats">
            <div className="break-stat-row">
              <div className="break-stat">
                <span className="break-stat-val">{completedBreaks}</span>
                <span className="break-stat-lbl">🌟 Breaks Taken</span>
              </div>
              <div className="break-stat">
                <span className="break-stat-val">{totalRestTime}m</span>
                <span className="break-stat-lbl">😴 Rest Time</span>
              </div>
              <div className="break-stat">
                <span className="break-stat-val">{activities.filter(a => !a.done).length}</span>
                <span className="break-stat-lbl">🎯 Planned</span>
              </div>
            </div>
            <div className="progress-bar" style={{ marginTop: '0.75rem' }}>
              <div className="progress-fill" style={{ width: `${totalMin ? (doneMin / totalMin) * 100 : 0}%`, background: 'linear-gradient(90deg, var(--lavender), var(--mint))' }} />
            </div>
          </div>

          {/* Quick Add Presets */}
          <div className="card">
            <h3 className="card-title">⚡ Quick Add Activities</h3>
            <div className="presets-grid">
              {PRESET_ACTIVITIES.map(p => (
                <button key={p.name} className="preset-btn" onClick={() => addPreset(p)}>
                  <span className="preset-icon">{p.icon}</span>
                  <span className="preset-name">{p.name}</span>
                  <span className="preset-dur">{p.duration}min</span>
                </button>
              ))}
            </div>
          </div>

          {/* Activity List */}
          <div className="break-activities">
            <div className="activities-header">
              <h3 className="card-title" style={{ marginBottom: 0 }}>📋 My Break Activities</h3>
              <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>+ Custom</button>
            </div>
            {activities.length === 0 ? (
              <div className="empty-state" style={{ padding: '2rem' }}>
                <span className="empty-emoji">🌻</span>
                <p>No activities yet!</p>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>Add some fun break time~</p>
              </div>
            ) : (
              <div className="activities-list">
                {activities.map(act => (
                  <div key={act.id} className={`activity-item card ${act.done ? 'activity-done' : ''}`}>
                    <div className="activity-icon-wrap">
                      <span className="activity-icon">{act.icon}</span>
                    </div>
                    <div className="activity-body">
                      <div className="activity-name">{act.name}</div>
                      <div className="activity-meta">
                        <span className={`badge ${colorClass[act.color] || 'badge-lavender'}`}>{act.category}</span>
                        <span className="badge badge-sky">⏱ {act.duration}min</span>
                      </div>
                      {act.note && <div className="activity-note">{act.note}</div>}
                    </div>
                    <div className="activity-actions">
                      {!act.done && (
                        <button
                          className="btn btn-mint btn-sm"
                          onClick={() => startTimer(act.id, act.duration)}
                          disabled={!!activeTimer && activeTimer.id !== act.id}
                        >▶</button>
                      )}
                      <button className={`btn btn-sm ${act.done ? 'btn-outline' : 'btn-secondary'}`} onClick={() => toggleDone(act.id)}>
                        {act.done ? '↩️' : '✓'}
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => deleteActivity(act.id)}>🗑️</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Hobby Schedule */}
        <div className="break-right">
          <div className="card">
            <h3 className="card-title">🗓️ Weekly Hobby Schedule</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-light)', marginBottom: '1rem' }}>
              Plan your hobbies for each day of the week! 🌈
            </p>
            <div className="hobby-schedule-grid">
              {DAYS.map(day => {
                const slots = schedule.filter(s => s.day === day);
                return (
                  <div key={day} className="hobby-day-col">
                    <div className="hobby-day-label">{day}</div>
                    {slots.map(s => (
                      <div key={s.id} className="hobby-slot">
                        <span>{s.icon} {s.name}</span>
                        <button className="hobby-del" onClick={() => setSchedule(sch => sch.filter(x => x.id !== s.id))}>×</button>
                      </div>
                    ))}
                    <div className="hobby-add-slot" onClick={() => { setSelectedDay(day); setShowForm(true); }}>+</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Icon Picker Preview */}
          <div className="card">
            <h3 className="card-title">🎭 Hobby Emoji Board</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-light)', marginBottom: '0.75rem' }}>Pick an emoji for your activity!</p>
            <div className="emoji-board">
              {HOBBY_ICONS.map(icon => (
                <button
                  key={icon}
                  className={`emoji-btn${form.icon === icon ? ' selected' : ''}`}
                  onClick={() => setForm(f => ({ ...f, icon }))}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Add Activity Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-card card" onClick={e => e.stopPropagation()}>
            <h3 className="card-title">🌸 Add Break Activity</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>🎭 Icon</label>
                <div className="emoji-board" style={{ marginTop: '0' }}>
                  {HOBBY_ICONS.map(icon => (
                    <button key={icon} className={`emoji-btn${form.icon === icon ? ' selected' : ''}`} onClick={() => setForm(f => ({ ...f, icon }))}>
                      {icon}
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>📝 Activity Name</label>
                <input type="text" placeholder="e.g. Read manga, play guitar..." value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>⏱ Duration (minutes)</label>
                <input type="number" min="1" max="120" value={form.duration} onChange={e => setForm(f => ({ ...f, duration: +e.target.value }))} />
              </div>
              <div className="form-group">
                <label>🏷️ Category</label>
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                  {['Active', 'Creative', 'Mindful', 'Social', 'Refresh', 'Health', 'Fun'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              {selectedDay && (
                <>
                  <div className="form-group">
                    <label>📅 Day</label>
                    <select value={selectedDay} onChange={e => setSelectedDay(e.target.value)}>
                      {DAYS.map(d => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>⏰ Time</label>
                    <input type="time" value={form.time || ''} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} />
                  </div>
                </>
              )}
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>💬 Note</label>
                <input type="text" placeholder="Any notes..." value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} />
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
              {selectedDay && <button className="btn btn-secondary" onClick={addToSchedule}>📅 Schedule</button>}
              <button className="btn btn-primary" onClick={addActivity}>✨ Add Activity</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
