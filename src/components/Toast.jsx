import React from 'react';

export default function Toast({ toasts }) {
  if (!toasts.length) return null;
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className="toast">
          <span style={{ fontSize: '1.2rem' }}>{t.emoji}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
