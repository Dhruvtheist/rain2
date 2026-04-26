import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={{
      background: 'var(--forest-900)',
      color: 'var(--text-on-dark-muted)',
      padding: '3.5rem 0 1.75rem',
      marginTop: 'auto',
      borderTop: '1px solid rgba(255,255,255,0.06)',
    }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '2.5rem', marginBottom: '2.5rem' }}>
          {/* Brand */}
          <div style={{ gridColumn: 'span 1' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
              <div style={{
                width: 32, height: 32, borderRadius: 9,
                background: 'linear-gradient(145deg, var(--forest-500), var(--forest-700))',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem',
              }}>💧</div>
              <span style={{ fontWeight: 800, fontSize: '1rem', letterSpacing: '-0.03em', color: 'var(--text-on-dark)' }}>
                RainHarvest
              </span>
            </div>
            <p style={{ fontSize: '0.85rem', lineHeight: 1.75, color: 'rgba(255,255,255,0.5)', maxWidth: 220 }}>
              Empowering communities to harvest every drop of rain. Built for SDG 6 — Clean Water and Sanitation.
            </p>
            <div style={{ marginTop: '1.25rem' }}>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                background: 'rgba(94,234,212,0.1)', border: '1px solid rgba(94,234,212,0.2)',
                borderRadius: 'var(--radius-full)', padding: '0.25rem 0.75rem',
                fontSize: '0.75rem', fontWeight: 700, color: 'var(--teal-300)',
                letterSpacing: '0.04em',
              }}>
                🎯 SDG 6 ALIGNED
              </span>
            </div>
          </div>

          {/* Navigate */}
          <div>
            <h4 style={{ color: 'rgba(255,255,255,0.35)', marginBottom: '1rem', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700 }}>Navigate</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {[['/', 'Home'], ['/calculator', 'Calculator'], ['/tutorials', 'Learn'], ['/providers', 'Providers'], ['/leaderboard', 'Leaderboard']].map(([path, label]) => (
                <Link key={path} to={path} style={{
                  color: 'rgba(255,255,255,0.5)', fontSize: '0.875rem',
                  transition: 'color 0.2s', textDecoration: 'none',
                }}
                onMouseEnter={e => e.target.style.color = 'var(--forest-300)'}
                onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.5)'}
                >{label}</Link>
              ))}
            </div>
          </div>

          {/* Team */}
          <div>
            <h4 style={{ color: 'rgba(255,255,255,0.35)', marginBottom: '1rem', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700 }}>Team</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.86rem', color: 'rgba(255,255,255,0.5)' }}>
              <span>Rugved Dalvi</span>
              <span>Rutvij Kimmatkar</span>
              <span>Kalanidhi Namboothiri</span>
              <span>Jigyasa Rathi</span>
              <span style={{ marginTop: '0.5rem', color: 'var(--teal-300)', fontSize: '0.82rem' }}>
                Guide: Prof. Prasad Padalkar
              </span>
            </div>
          </div>
        </div>

        <div style={{
          borderTop: '1px solid rgba(255,255,255,0.08)',
          paddingTop: '1.5rem',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem',
        }}>
          <span style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.3)' }}>
            © 2026 RainHarvest Portal · IT SEM IV Mini Project 2025-2026
          </span>
          <a href="https://github.com" target="_blank" rel="noreferrer" style={{
            fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center', gap: '0.35rem',
            transition: 'color 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--forest-300)'}
          onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}
          >
            ⭐ GitHub Repo
          </a>
        </div>
      </div>
    </footer>
  );
}
