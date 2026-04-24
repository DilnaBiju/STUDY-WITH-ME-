import React, { useState, useEffect, useRef, useCallback } from 'react';
import './Pomodoro.css';

const MODES = [
  { key: 'focus',    label: '🍅 Focus',      duration: 25 * 60, color: '#ff6eb0' },
  { key: 'short',    label: '☕ Short Break', duration: 5 * 60,  color: '#44e5b8' },
  { key: 'long',     label: '🌙 Long Break',  duration: 15 * 60, color: '#b06bff' },
];

const QUOTES = [
  "Believe in yourself! 🌟",
  "You're doing amazing, keep going! 💪",
  "Every second counts, future genius! 🎓",
  "Stay focused, your dreams are worth it! ✨",
  "Small steps lead to big achievements! 🚀",
  "You've got this, superstar! ⭐",
  "Hard work today, success tomorrow! 🌈",
  "Keep pushing, you're almost there! 🎯",
];

function pad(n) { return String(n).padStart(2, '0'); }

export default function Pomodoro({ addToast }) {
  const [modeIdx, setModeIdx]     = useState(0);
  const [customMin, setCustomMin] = useState('');
  const [timeLeft, setTimeLeft]   = useState(MODES[0].duration);
  const [running, setRunning]     = useState(false);
  const [sessions, setSessions]   = useState(0);
  const [quoteIdx, setQuoteIdx]   = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [totalStudied, setTotalStudied] = useState(0); // seconds
  const [rings, setRings]         = useState(0);

  const intervalRef = useRef(null);
  const startTimeRef = useRef(null);
  const spentRef = useRef(0);

  const mode = MODES[modeIdx];
  const fullDuration = customMin ? customMin * 60 : mode.duration;
  const progress = ((fullDuration - timeLeft) / fullDuration) * 100;

  const clearTimer = () => { clearInterval(intervalRef.current); intervalRef.current = null; };

  const handleComplete = useCallback(() => {
    clearTimer();
    setRunning(false);
    if (modeIdx === 0) {
      setSessions(s => s + 1);
      setTotalStudied(t => t + fullDuration);
      addToast('🍅 Focus session complete! Take a break!', '🌸');
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 2500);
      setRings(r => r + 1);
    } else {
      addToast('Break over! Time to focus! 🍅', '⏰');
    }
    setQuoteIdx(q => (q + 1) % QUOTES.length);
    setTimeLeft(fullDuration);
  }, [modeIdx, fullDuration, addToast]);

  useEffect(() => {
    if (running) {
      startTimeRef.current = Date.now();
      intervalRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) { handleComplete(); return 0; }
          return t - 1;
        });
      }, 1000);
    } else {
      clearTimer();
    }
    return clearTimer;
  }, [running, handleComplete]);

  const toggleTimer = () => setRunning(r => !r);
  const resetTimer  = () => { clearTimer(); setRunning(false); setTimeLeft(fullDuration); };

  const switchMode = (idx) => {
    clearTimer(); setRunning(false); setModeIdx(idx);
    setCustomMin('');
    setTimeLeft(MODES[idx].duration);
  };

  const applyCustom = () => {
    const mins = parseInt(customMin, 10);
    if (!mins || mins < 1 || mins > 180) { addToast('Please enter 1–180 minutes', '⚠️'); return; }
    clearTimer(); setRunning(false); setTimeLeft(mins * 60);
  };

  const totalMin  = Math.floor(totalStudied / 60);
  const hours     = Math.floor(totalMin / 60);
  const mins      = totalMin % 60;

  // SVG ring progress
  const R = 110;
  const CIRCUM = 2 * Math.PI * R;
  const offset = CIRCUM * (1 - progress / 100);

  const angle = (progress / 100) * 360;
  const dotX = 160 + R * Math.cos((angle - 90) * Math.PI / 180);
  const dotY = 160 + R * Math.sin((angle - 90) * Math.PI / 180);

  return (
    <div className="pomodoro-page">
      {showConfetti && (
        <div className="confetti-burst">
          {['🌸','✨','⭐','🎉','💕','🌈','🎊','💫'].map((e, i) => (
            <span key={i} className="confetti-piece" style={{ '--i': i }}>{e}</span>
          ))}
        </div>
      )}

      <div className="page-header">
        <h2>🍅 Pomodoro Timer</h2>
        <p>Stay focused and productive with timed study sessions!</p>
      </div>

      <div className="pomodoro-layout">
        {/* Timer Card */}
        <div className="card timer-card">
          {/* Mode Selector */}
          <div className="mode-selector">
            {MODES.map((m, i) => (
              <button
                key={m.key}
                className={`mode-btn${modeIdx === i ? ' active' : ''}`}
                style={{ '--mode-color': m.color }}
                onClick={() => switchMode(i)}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* SVG Timer Ring */}
          <div className="timer-ring-wrap">
            <svg viewBox="0 0 320 320" className="timer-svg">
              <defs>
                <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={mode.color} />
                  <stop offset="100%" stopColor="#6bcbff" />
                </linearGradient>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="6" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>
              {/* Background ring */}
              <circle cx="160" cy="160" r={R} fill="none" stroke="rgba(176,107,255,0.15)" strokeWidth="16" />
              {/* Progress ring */}
              <circle
                cx="160" cy="160" r={R}
                fill="none"
                stroke="url(#ringGrad)"
                strokeWidth="16"
                strokeLinecap="round"
                strokeDasharray={CIRCUM}
                strokeDashoffset={offset}
                transform="rotate(-90 160 160)"
                filter="url(#glow)"
                style={{ transition: 'stroke-dashoffset 1s linear' }}
              />
              {/* Dot */}
              {progress > 0 && (
                <circle cx={dotX} cy={dotY} r="8" fill={mode.color} filter="url(#glow)" />
              )}
            </svg>

            <div className="timer-center">
              <div className="timer-mode-emoji">
                {modeIdx === 0 ? '🍅' : modeIdx === 1 ? '☕' : '🌙'}
              </div>
              <div className="timer-display">
                {pad(Math.floor(timeLeft / 60))}:{pad(timeLeft % 60)}
              </div>
              <div className="timer-label">{mode.label}</div>
            </div>
          </div>

          {/* Controls */}
          <div className="timer-controls">
            <button className="btn btn-outline btn-sm" onClick={resetTimer}>🔄 Reset</button>
            <button
              className={`btn btn-lg ${running ? 'btn-secondary' : 'btn-primary'}`}
              onClick={toggleTimer}
            >
              {running ? '⏸ Pause' : '▶️ Start'}
            </button>
            <button className="btn btn-outline btn-sm" onClick={() => setTimeLeft(t => Math.min(t + 60, 99 * 60))}>
              +1 min
            </button>
          </div>

          {/* Custom Duration */}
          <div className="custom-duration">
            <input
              type="number"
              placeholder="Custom mins..."
              value={customMin}
              min="1" max="180"
              onChange={e => setCustomMin(e.target.value)}
              style={{ textAlign: 'center' }}
            />
            <button className="btn btn-mint btn-sm" onClick={applyCustom}>Set ✓</button>
          </div>
        </div>

        {/* Stats & Quote */}
        <div className="pomodoro-side">
          {/* Session Stats */}
          <div className="card stats-card">
            <h3 className="card-title">📊 Today's Stats</h3>
            <div className="stats-grid">
              <div className="stat-item">
                <div className="stat-value">{sessions}</div>
                <div className="stat-label">🍅 Sessions</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{hours}h {mins}m</div>
                <div className="stat-label">⏱ Studied</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{rings}</div>
                <div className="stat-label">🔔 Completed</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{Math.max(0, 4 - sessions % 4)}</div>
                <div className="stat-label">Until Long Break</div>
              </div>
            </div>
            <div className="progress-bar" style={{ marginTop: '1rem' }}>
              <div className="progress-fill" style={{ width: `${(sessions % 4) * 25}%` }} />
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '0.4rem', textAlign: 'center' }}>
              {sessions % 4}/4 sessions until long break 🌙
            </p>
          </div>

          {/* Motivational Quote */}
          <div className="card quote-card">
            <div className="quote-emoji">💬</div>
            <p className="quote-text">"{QUOTES[quoteIdx]}"</p>
            <button
              className="btn btn-outline btn-sm"
              style={{ marginTop: '1rem', width: '100%' }}
              onClick={() => setQuoteIdx(q => (q + 1) % QUOTES.length)}
            >
              Next quote ✨
            </button>
          </div>

          {/* Cute Tomato Count */}
          <div className="card tomato-count-card">
            <h3 className="card-title" style={{ marginBottom: '0.75rem' }}>🍅 Tomatoes Earned</h3>
            <div className="tomato-grid">
              {Array.from({ length: Math.min(sessions, 12) }).map((_, i) => (
                <span key={i} className="tomato-icon">🍅</span>
              ))}
              {sessions === 0 && <p style={{ color: 'var(--text-light)', fontSize: '0.85rem' }}>Start your first session!</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
