import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import BASE_URL from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';

const CATEGORIES = ['all', 'basics', 'installation', 'maintenance', 'policy'];
const CATEGORY_LABELS = { all: 'All', basics: 'Basics', installation: 'Installation', maintenance: 'Maintenance', policy: 'Policy' };
const DIFF_CONFIG = {
  beginner:     { color: 'var(--success)',  bg: 'rgba(16,185,129,0.1)',  border: 'rgba(16,185,129,0.2)' },
  intermediate: { color: 'var(--warning)',  bg: 'rgba(251,191,36,0.1)', border: 'rgba(251,191,36,0.2)' },
  advanced:     { color: 'var(--danger)',   bg: 'rgba(248,113,113,0.1)', border: 'rgba(248,113,113,0.2)' },
};

function TutorialModal({ tutorial, onClose }) {
  if (!tutorial) return null;
  const diff = DIFF_CONFIG[tutorial.difficulty] || DIFF_CONFIG.beginner;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <motion.div
        className="modal-content"
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        style={{ maxWidth: 700, maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
        onClick={e => e.stopPropagation()}
      >
        <button onClick={onClose} style={{
          position: 'absolute', top: '1.25rem', right: '1.25rem',
          width: 32, height: 32, borderRadius: 8,
          background: 'var(--bg2)', border: '1px solid var(--border)',
          cursor: 'pointer', fontSize: '0.95rem', color: 'var(--text-muted)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 700, transition: 'background 0.15s', zIndex: 10,
        }}>✕</button>

        <div style={{ 
          overflowY: 'auto', 
          flex: 1, 
          paddingRight: '0.5rem',
          scrollBehavior: 'smooth',
        }}>
          <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
            <span className="badge badge-blue">{CATEGORY_LABELS[tutorial.category]}</span>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
              padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-full)',
              fontSize: '0.78rem', fontWeight: 600,
              background: diff.bg, color: diff.color, border: `1px solid ${diff.border}`,
            }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: diff.color, display: 'inline-block' }} />
              {tutorial.difficulty}
            </span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              📖 {tutorial.readTime} min read
            </span>
          </div>

          <h2 style={{ marginBottom: '1.5rem', letterSpacing: '-0.02em', lineHeight: 1.3 }}>{tutorial.title}</h2>

          {tutorial.videoUrl && (
            <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, marginBottom: '1.75rem', borderRadius: 'var(--radius)', overflow: 'hidden', background: 'var(--bg2)' }}>
              <iframe src={tutorial.videoUrl} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
                allowFullScreen title={tutorial.title} frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" />
            </div>
          )}

          <div style={{ lineHeight: 1.85, color: 'var(--text-secondary)', whiteSpace: 'pre-line', fontSize: '0.95rem', paddingRight: '0.5rem' }}>
            {tutorial.content}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function TutorialsPage() {
  const [tutorials, setTutorials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await axios.get(`${BASE_URL}/api/tutorials${category !== 'all' ? `?category=${category}` : ''}`);
        setTutorials(data);
      } catch {}
      setLoading(false);
    };
    load();
  }, [category]);

  return (
    <div style={{ padding: '3rem 0 5rem', minHeight: '85vh', background: 'var(--bg)' }}>
      <div className="container">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          style={{ textAlign: 'center', marginBottom: '3rem' }}
        >
          <span className="section-eyebrow">Knowledge base</span>
          <h1 style={{ letterSpacing: '-0.03em', marginBottom: '0.6rem' }}>Learn Rainwater Harvesting</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>From basics to installation — everything you need to know</p>
        </motion.div>

        {/* Category pills */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          {CATEGORIES.map((cat, i) => (
            <motion.button
              key={cat}
              onClick={() => setCategory(cat)}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.35 }}
              style={{
                padding: '0.45rem 1.1rem', borderRadius: 'var(--radius-full)', cursor: 'pointer',
                border: `1.5px solid ${category === cat ? 'var(--forest-500)' : 'var(--border-mid)'}`,
                background: category === cat ? 'linear-gradient(145deg,var(--forest-500),var(--forest-700))' : 'var(--card-bg)',
                color: category === cat ? '#fff' : 'var(--text-muted)',
                fontFamily: 'var(--font-sans)', fontWeight: category === cat ? 700 : 500, fontSize: '0.875rem',
                transition: 'all 0.2s',
                boxShadow: category === cat ? '0 2px 10px rgba(58,125,88,0.3)' : 'var(--shadow-xs)',
              }}>
              {CATEGORY_LABELS[cat]}
            </motion.button>
          ))}
        </div>

        {loading ? <LoadingSpinner /> : (
          tutorials.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
              <p style={{ color: 'var(--text-muted)' }}>No tutorials found. Run the seed script to add some!</p>
            </div>
          ) : (
            <motion.div className="grid grid-3" layout>
              {tutorials.map((t, i) => {
                const diff = DIFF_CONFIG[t.difficulty] || DIFF_CONFIG.beginner;
                return (
                  <motion.div
                    key={t._id}
                    className="card"
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.45 }}
                    onClick={() => setSelected(t)}
                    style={{ cursor: 'pointer', padding: '1.75rem' }}
                  >
                    {/* Top meta row */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <span className="badge badge-blue" style={{ fontSize: '0.72rem' }}>{CATEGORY_LABELS[t.category]}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        {t.videoUrl && (
                          <span style={{
                            display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                            fontSize: '0.72rem', fontWeight: 600, color: '#e74c3c',
                            background: 'rgba(231, 76, 60, 0.1)', border: '1px solid rgba(231, 76, 60, 0.25)',
                            padding: '0.2rem 0.55rem', borderRadius: 'var(--radius-full)',
                          }}>
                            <span style={{ display: 'inline-block' }}>🎥</span>
                            Video
                          </span>
                        )}
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                          fontSize: '0.72rem', fontWeight: 600, color: diff.color,
                          background: diff.bg, border: `1px solid ${diff.border}`,
                          padding: '0.2rem 0.55rem', borderRadius: 'var(--radius-full)',
                        }}>
                          <span style={{ width: 5, height: 5, borderRadius: '50%', background: diff.color, display: 'inline-block' }} />
                          {t.difficulty}
                        </span>
                      </div>
                    </div>

                    {/* Thumbnail */}
                    {t.infographicUrl ? (
                      <div style={{ marginBottom: '1rem', borderRadius: 'var(--radius-sm)', overflow: 'hidden', height: 130, position: 'relative' }}>
                        <img src={t.infographicUrl} alt={t.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s var(--ease)' }}
                          onMouseEnter={e => e.target.style.transform = 'scale(1.04)'}
                          onMouseLeave={e => e.target.style.transform = 'scale(1)'} />
                        {t.videoUrl && (
                          <div style={{
                            position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                            width: 44, height: 44, borderRadius: '50%', background: 'rgba(0,0,0,0.4)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '1.4rem', backdropFilter: 'blur(4px)',
                          }}>▶️</div>
                        )}
                      </div>
                    ) : t.videoUrl ? (
                      <div style={{ marginBottom: '1rem', borderRadius: 'var(--radius-sm)', overflow: 'hidden', height: 130, background: 'var(--bg2)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                        <div style={{ fontSize: '2rem' }}>🎥</div>
                        <div style={{
                          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                          width: 44, height: 44, borderRadius: '50%', background: 'rgba(255,255,255,0.9)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '1.4rem', color: '#000',
                        }}>▶️</div>
                      </div>
                    ) : null}

                    <h3 style={{ fontSize: '1.025rem', marginBottom: '0.6rem', lineHeight: 1.4, letterSpacing: '-0.015em' }}>{t.title}</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem', lineHeight: 1.65 }}>
                      {(t.content || '').slice(0, 120)}...
                    </p>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500 }}>📖 {t.readTime} min</span>
                      <span style={{ fontSize: '0.82rem', color: 'var(--forest-600)', fontWeight: 700 }}>Read →</span>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )
        )}
      </div>

      <AnimatePresence>
        {selected && <TutorialModal tutorial={selected} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </div>
  );
}
