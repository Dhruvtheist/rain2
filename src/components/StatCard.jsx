import React from 'react';
import { motion } from 'framer-motion';

export default function StatCard({ icon, value, label, color = 'var(--forest-600)', suffix = '', delay = 0 }) {
  return (
    <motion.div
      className="card"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      style={{ textAlign: 'center', padding: '1.75rem 1.5rem' }}
    >
      <div style={{
        width: 48, height: 48, borderRadius: 14,
        background: `${color}18`,
        border: `1px solid ${color}30`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '1.35rem', margin: '0 auto 1rem',
      }}>{icon}</div>
      <div style={{
        fontSize: '1.875rem', fontWeight: 800, color,
        lineHeight: 1, letterSpacing: '-0.04em', marginBottom: '0.35rem',
      }}>
        {value}{suffix}
      </div>
      <div style={{ color: 'var(--text-muted)', fontWeight: 500, fontSize: '0.85rem' }}>
        {label}
      </div>
    </motion.div>
  );
}
