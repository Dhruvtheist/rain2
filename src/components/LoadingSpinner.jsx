import React from 'react';

export default function LoadingSpinner({ size = 40, text = 'Loading...' }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', gap: '1rem', minHeight: 220, padding: '2rem',
    }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <div style={{
          width: size, height: size,
          border: `2.5px solid var(--border-mid)`,
          borderTop: `2.5px solid var(--forest-500)`,
          borderRadius: '50%',
          animation: 'spin 0.7s linear infinite',
        }} />
        <div style={{
          position: 'absolute', inset: 0, display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          fontSize: size * 0.35 + 'px',
        }}>💧</div>
      </div>
      <span style={{ color: 'var(--text-muted)', fontWeight: 500, fontSize: '0.875rem' }}>{text}</span>
    </div>
  );
}
