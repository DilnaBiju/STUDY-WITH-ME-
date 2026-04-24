import React, { useState, useCallback } from 'react';
import Pomodoro from './components/Pomodoro';
import TodoList from './components/TodoList';
import Timetable from './components/Timetable';
import ExamSchedule from './components/ExamSchedule';
import BreakPlanner from './components/BreakPlanner';
import Toast from './components/Toast';

const TABS = [
  { id: 'pomodoro', label: 'Pomodoro', icon: '🍅' },
  { id: 'todo',     label: 'To-Do List', icon: '✅' },
  { id: 'timetable',label: 'Timetable', icon: '📅' },
  { id: 'exams',    label: 'Exam Dates', icon: '📝' },
  { id: 'breaks',   label: 'Break Time', icon: '🌸' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('pomodoro');
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, emoji = '✨') => {
    const id = Date.now();
    setToasts(t => [...t, { id, message, emoji }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  }, []);

  return (
    <div className="app-wrapper">
      {/* Background blobs */}
      <div className="bg-blob bg-blob-1" />
      <div className="bg-blob bg-blob-2" />
      <div className="bg-blob bg-blob-3" />

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span className="logo-emoji">📚</span>
          <h1>Study<br/>With Me</h1>
          <p>✨ your cute study buddy</p>
        </div>

        <nav className="sidebar-nav">
          {TABS.map(tab => (
            <button
              key={tab.id}
              className={`nav-btn${activeTab === tab.id ? ' active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="nav-icon">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <p>study hard, dream big 🌙</p>
          <p style={{ marginTop: '0.25rem' }}>made with 💕</p>
        </div>
      </aside>

      {/* Main */}
      <main className="main-content">
        {activeTab === 'pomodoro' && <Pomodoro addToast={addToast} />}
        {activeTab === 'todo'     && <TodoList addToast={addToast} />}
        {activeTab === 'timetable'&& <Timetable addToast={addToast} />}
        {activeTab === 'exams'    && <ExamSchedule addToast={addToast} />}
        {activeTab === 'breaks'   && <BreakPlanner addToast={addToast} />}
      </main>

      {/* Toast notifications */}
      <Toast toasts={toasts} />
    </div>
  );
}
