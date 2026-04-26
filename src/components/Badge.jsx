import React from 'react';

const BADGES = {
  Droplet: { emoji: '💧', color: 'var(--forest-700)', bg: 'rgba(58,125,88,0.1)', border: 'rgba(58,125,88,0.2)', label: 'Droplet' },
  Stream:  { emoji: '🌊', color: '#0369a1', bg: 'rgba(3,105,161,0.1)', border: 'rgba(3,105,161,0.2)', label: 'Stream' },
  River:   { emoji: '🏞️', color: '#065f46', bg: 'rgba(6,95,70,0.1)', border: 'rgba(6,95,70,0.2)', label: 'River' },
  Ocean:   { emoji: '🌍', color: '#1e3a5f', bg: 'rgba(30,58,95,0.1)', border: 'rgba(30,58,95,0.2)', label: 'Ocean' },
};

export default function Badge({ badge = 'Droplet', size = 'md' }) {
  const b = BADGES[badge] || BADGES.Droplet;
  const sz = size === 'lg' ? { padding: '0.4rem 1.1rem', fontSize: '0.9rem' }
           : size === 'sm' ? { padding: '0.2rem 0.55rem', fontSize: '0.72rem' }
           : { padding: '0.28rem 0.8rem', fontSize: '0.8rem' };
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
      background: b.bg, color: b.color,
      border: `1px solid ${b.border}`,
      borderRadius: 'var(--radius-full)', fontWeight: 700, ...sz,
    }}>
      {b.emoji} {b.label}
    </span>
  );
}

export { BADGES };
