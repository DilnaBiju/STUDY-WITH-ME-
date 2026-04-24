import React, { useState, useEffect } from 'react';
import './TodoList.css';

const PRIORITIES = [
  { key: 'high',   label: '🔴 High',   color: '#ff6b8a' },
  { key: 'medium', label: '🟡 Medium', color: '#ffb347' },
  { key: 'low',    label: '🟢 Low',    color: '#98e4c8' },
];

const SUBJECTS = ['📐 Math', '🔬 Science', '📖 English', '🌍 History', '🎨 Art', '💻 Computer', '🎵 Music', '🏃 PE', '📚 Other'];

function genId() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }

export default function TodoList({ addToast }) {
  const [tasks, setTasks] = useState(() => {
    try { return JSON.parse(localStorage.getItem('swm-todos') || '[]'); } catch { return []; }
  });
  const [text, setText]       = useState('');
  const [priority, setPriority] = useState('medium');
  const [subject, setSubject]   = useState('📚 Other');
  const [dueDate, setDueDate]   = useState('');
  const [filter, setFilter]     = useState('all');
  const [editId, setEditId]     = useState(null);
  const [editText, setEditText] = useState('');

  useEffect(() => {
    localStorage.setItem('swm-todos', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    if (!text.trim()) { addToast('Type something first! 🌸', '❗'); return; }
    const task = { id: genId(), text: text.trim(), done: false, priority, subject, dueDate, createdAt: new Date().toISOString() };
    setTasks(t => [task, ...t]);
    setText(''); setDueDate('');
    addToast('Task added! Keep it up! 💪', '✅');
  };

  const toggleDone = (id) => {
    setTasks(t => t.map(x => x.id === id ? { ...x, done: !x.done } : x));
    const task = tasks.find(x => x.id === id);
    if (!task.done) addToast('Task completed! You\'re amazing! 🌟', '🎉');
  };

  const deleteTask = (id) => {
    setTasks(t => t.filter(x => x.id !== id));
    addToast('Task removed! 🗑️', '🗑️');
  };

  const saveEdit = (id) => {
    if (!editText.trim()) return;
    setTasks(t => t.map(x => x.id === id ? { ...x, text: editText.trim() } : x));
    setEditId(null);
  };

  const clearDone = () => {
    setTasks(t => t.filter(x => !x.done));
    addToast('Cleared completed tasks! ✨', '🧹');
  };

  const filtered = tasks.filter(t => {
    if (filter === 'active')   return !t.done;
    if (filter === 'done')     return t.done;
    if (filter === 'high')     return t.priority === 'high' && !t.done;
    return true;
  });

  const doneCount   = tasks.filter(t => t.done).length;
  const totalCount  = tasks.length;
  const pct         = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;

  const today = new Date().toISOString().slice(0, 10);
  const isOverdue = (due) => due && due < today;
  const isToday   = (due) => due === today;

  const priorityColor = (p) => PRIORITIES.find(x => x.key === p)?.color || '#ccc';

  return (
    <div className="todo-page">
      <div className="page-header">
        <h2>✅ To-Do List</h2>
        <p>Keep track of everything you need to do, cutie!</p>
      </div>

      <div className="todo-layout">
        {/* Add Task */}
        <div className="card add-task-card">
          <h3 className="card-title">+ Add New Task</h3>
          <input
            type="text"
            placeholder="What do you need to study? 📖"
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addTask()}
            style={{ marginBottom: '0.75rem' }}
          />
          <div className="task-meta-row">
            <select value={subject} onChange={e => setSubject(e.target.value)}>
              {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={priority} onChange={e => setPriority(e.target.value)}>
              {PRIORITIES.map(p => <option key={p.key} value={p.key}>{p.label}</option>)}
            </select>
            <input
              type="date"
              value={dueDate}
              min={today}
              onChange={e => setDueDate(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" style={{ width: '100%', marginTop: '0.75rem' }} onClick={addTask}>
            ✨ Add Task
          </button>
        </div>

        {/* Tasks Panel */}
        <div className="tasks-panel">
          {/* Progress & Filters */}
          <div className="card progress-header-card">
            <div className="progress-row">
              <span className="progress-label">Progress: {doneCount}/{totalCount} tasks done 🎯</span>
              <span className="progress-pct">{pct}%</span>
            </div>
            <div className="progress-bar" style={{ marginTop: '0.5rem', height: '12px' }}>
              <div className="progress-fill" style={{ width: `${pct}%`, background: pct === 100
                ? 'linear-gradient(90deg, var(--mint), #6adbaf)'
                : 'linear-gradient(90deg, var(--pink), var(--lavender))' }} />
            </div>
            {pct === 100 && totalCount > 0 && (
              <p style={{ marginTop: '0.5rem', textAlign: 'center', fontSize: '0.88rem', color: 'var(--mint)', fontWeight: 700 }}>
                🎉 All tasks complete! You're a legend!
              </p>
            )}
          </div>

          <div className="filter-row">
            {['all', 'active', 'done', 'high'].map(f => (
              <button key={f} className={`filter-btn${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}>
                {f === 'all' ? '📋 All' : f === 'active' ? '⏳ Active' : f === 'done' ? '✅ Done' : '🔴 High Priority'}
              </button>
            ))}
            {doneCount > 0 && (
              <button className="btn btn-outline btn-sm" style={{ marginLeft: 'auto' }} onClick={clearDone}>
                🧹 Clear done
              </button>
            )}
          </div>

          {/* Task List */}
          <div className="task-list">
            {filtered.length === 0 && (
              <div className="empty-state">
                <span className="empty-emoji">🌸</span>
                <p>No tasks here yet!</p>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>Add something to get started~</p>
              </div>
            )}
            {filtered.map(task => (
              <div
                key={task.id}
                className={`task-item ${task.done ? 'task-done' : ''}`}
                style={{ '--priority-color': priorityColor(task.priority) }}
              >
                <div className="task-left">
                  <button
                    className={`check-btn ${task.done ? 'checked' : ''}`}
                    onClick={() => toggleDone(task.id)}
                  >
                    {task.done ? '✓' : ''}
                  </button>
                </div>

                <div className="task-body">
                  {editId === task.id ? (
                    <div className="edit-row">
                      <input
                        type="text"
                        value={editText}
                        onChange={e => setEditText(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') saveEdit(task.id); if (e.key === 'Escape') setEditId(null); }}
                        autoFocus
                      />
                      <button className="btn btn-primary btn-sm" onClick={() => saveEdit(task.id)}>Save</button>
                      <button className="btn btn-outline btn-sm" onClick={() => setEditId(null)}>Cancel</button>
                    </div>
                  ) : (
                    <>
                      <p className="task-text">{task.text}</p>
                      <div className="task-tags">
                        <span className="badge badge-lavender">{task.subject}</span>
                        <span className="badge" style={{
                          background: `${priorityColor(task.priority)}33`,
                          color: priorityColor(task.priority)
                        }}>
                          {PRIORITIES.find(p => p.key === task.priority)?.label}
                        </span>
                        {task.dueDate && (
                          <span className={`badge ${isOverdue(task.dueDate) ? 'badge-pink' : isToday(task.dueDate) ? 'badge-peach' : 'badge-sky'}`}>
                            📅 {isOverdue(task.dueDate) ? '⚠️ Overdue' : isToday(task.dueDate) ? 'Due Today!' : task.dueDate}
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </div>

                <div className="task-actions">
                  {!task.done && editId !== task.id && (
                    <button className="btn-icon btn btn-outline" onClick={() => { setEditId(task.id); setEditText(task.text); }} title="Edit">✏️</button>
                  )}
                  <button className="btn-icon btn btn-danger" onClick={() => deleteTask(task.id)} title="Delete">🗑️</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
