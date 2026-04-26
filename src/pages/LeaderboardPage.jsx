import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/Badge';
import BASE_URL from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';

const MEDAL_STYLES = [
  { bg: 'linear-gradient(145deg,#ffd700,#f59e0b)', shadow: 'rgba(245,158,11,0.35)', label: '🥇' },
  { bg: 'linear-gradient(145deg,#e2e8f0,#94a3b8)', shadow: 'rgba(148,163,184,0.3)', label: '🥈' },
  { bg: 'linear-gradient(145deg,#d97706,#b45309)', shadow: 'rgba(180,83,9,0.3)', label: '🥉' },
];

export default function LeaderboardPage() {
  const { user, getAuthHeader } = useAuth();
  const [entries, setEntries] = useState([]);
  const [myEntry, setMyEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('national');
  const [cityFilter, setCityFilter] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const url = view === 'city' && cityFilter
          ? `${BASE_URL}/api/leaderboard/city/${encodeURIComponent(cityFilter)}`
          : `${BASE_URL}/api/leaderboard`;
        const { data } = await axios.get(url);
        setEntries(data);
        if (user) {
          const { data: me } = await axios.get(`${BASE_URL}/api/leaderboard/me`, { headers: getAuthHeader() });
          setMyEntry(me);
        }
      } catch {}
      setLoading(false);
    };
    load();
  }, [view, cityFilter]);

  const top3 = entries.slice(0, 3);
  const rest = entries.slice(3);

  return (
    <div style={{ padding: '3rem 0 5rem', minHeight: '85vh', background: 'var(--bg)' }}>
      <div className="container">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          style={{ textAlign: 'center', marginBottom: '3rem' }}
        >
          <span className="section-eyebrow">Community</span>
          <h1 style={{ letterSpacing: '-0.03em', marginBottom: '0.6rem' }}>Leaderboard</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>Celebrating India's water conservation champions</p>
        </motion.div>

        {/* ── Controls ── */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2.5rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{
            display: 'flex', background: 'var(--card-bg)', border: '1px solid var(--border-mid)',
            borderRadius: 'var(--radius-full)', overflow: 'hidden', padding: '0.25rem',
            boxShadow: 'var(--shadow-xs)',
          }}>
            {[['national', '🌏 National'], ['city', '🏙️ By City']].map(([v, label]) => (
              <button key={v} onClick={() => setView(v)} style={{
                padding: '0.5rem 1.25rem', border: 'none', cursor: 'pointer',
                fontWeight: view === v ? 700 : 500, fontFamily: 'var(--font-sans)',
                fontSize: '0.875rem',
                background: view === v ? 'linear-gradient(145deg,var(--forest-500),var(--forest-700))' : 'transparent',
                color: view === v ? '#fff' : 'var(--text-muted)',
                borderRadius: 'var(--radius-full)',
                transition: 'all 0.2s',
                boxShadow: view === v ? '0 2px 8px rgba(58,125,88,0.3)' : 'none',
              }}>{label}</button>
            ))}
          </div>
          {view === 'city' && (
            <input type="text" className="form-input" placeholder="Enter city name"
              value={cityFilter} onChange={e => setCityFilter(e.target.value)}
              style={{ maxWidth: 200 }} />
          )}
        </div>

        {/* ── My rank banner ── */}
        <AnimatePresence>
          {myEntry && myEntry.rank && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              style={{
                background: 'linear-gradient(145deg,var(--forest-800),var(--forest-700))',
                borderRadius: 'var(--radius-lg)', padding: '1.5rem 2rem', marginBottom: '2rem',
                display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap',
                boxShadow: '0 8px 32px rgba(15,35,24,0.25)',
                border: '1px solid rgba(255,255,255,0.07)',
              }}
            >
              <div style={{
                width: 52, height: 52, borderRadius: 16,
                background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: '1.5rem', fontWeight: 900, color: '#fff',
                border: '1px solid rgba(255,255,255,0.15)', flexShrink: 0,
              }}>#{myEntry.rank}</div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '1rem', color: '#fff', marginBottom: '0.15rem' }}>Your Ranking</div>
                <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.85rem' }}>{user?.name || 'Anonymous'}</div>
              </div>
              <div style={{ marginLeft: 'auto', display: 'flex', gap: '2rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 900, fontSize: '1.35rem', color: 'var(--teal-300)', letterSpacing: '-0.03em' }}>
                    {myEntry.totalVolume?.toLocaleString()} L
                  </div>
                  <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.78rem', marginTop: '0.1rem' }}>Total Harvested</div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {loading ? <LoadingSpinner /> : entries.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🌧️</div>
            <p style={{ color: 'var(--text-muted)' }}>No entries yet. Run the seed script or start calculating!</p>
          </div>
        ) : (
          <>
            {/* ── Top 3 podium ── */}
            {top3.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem', marginBottom: '1.75rem' }}>
                {top3.map((e, i) => {
                  const medal = MEDAL_STYLES[i];
                  const isMe = user && e.displayName === user.name;
                  return (
                    <motion.div
                      key={e._id}
                      className="card"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1, duration: 0.5 }}
                      style={{
                        textAlign: 'center', padding: '2rem 1.5rem',
                        background: isMe ? 'rgba(58,125,88,0.07)' : 'var(--card-bg)',
                        border: isMe ? '1.5px solid rgba(58,125,88,0.25)' : '1px solid var(--glass-border)',
                        position: 'relative', overflow: 'visible',
                      }}
                    >
                      <div style={{
                        position: 'absolute', top: -16, left: '50%', transform: 'translateX(-50%)',
                        width: 32, height: 32, borderRadius: '50%',
                        background: medal.bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '1rem', boxShadow: `0 4px 12px ${medal.shadow}`,
                        border: '2px solid rgba(255,255,255,0.8)',
                      }}>{medal.label}</div>
                      <div style={{ marginTop: '0.5rem', marginBottom: '0.75rem' }}>
                        <div style={{ fontWeight: 800, fontSize: '1rem', marginBottom: '0.2rem' }}>
                          {e.userName} {user && e.userId === user.id && <span style={{ color: 'var(--forest-500)', fontSize: '0.78rem' }}>(You)</span>}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{e.cities ? e.cities.split(',')[0] : '—'}</div>
                      </div>
                      <div style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--forest-600)', letterSpacing: '-0.04em', marginBottom: '0.25rem' }}>
                        {e.totalVolume?.toLocaleString()} L
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--success)', fontWeight: 700, marginBottom: '1rem' }}>
                        ₹{e.totalSavings?.toLocaleString()} saved
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}

            {/* ── Rest table ── */}
            {rest.length > 0 && (
              <motion.div
                className="card"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                style={{ padding: 0, overflow: 'hidden' }}
              >
                <table className="data-table">
                  <thead>
                    <tr>
                      {['Rank', 'Name', 'City', 'Total Harvested', 'Savings (₹)', 'Calcs'].map(h => <th key={h}>{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {rest.map((e, i) => {
                      const isMe = user && e.userId === user.id;
                      return (
                        <tr key={e.userId} style={{
                          background: isMe ? 'rgba(58,125,88,0.05)' : 'transparent',
                          fontWeight: isMe ? 700 : 400,
                        }}>
                          <td>
                            <span style={{
                              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                              width: 28, height: 28, borderRadius: 8, fontSize: '0.82rem',
                              fontWeight: 700, background: 'var(--bg2)', color: 'var(--text-muted)',
                            }}>#{i + 4}</span>
                          </td>
                          <td style={{ fontWeight: 600 }}>
                            {e.userName} {isMe && <span style={{ color: 'var(--forest-500)', fontSize: '0.78rem', fontWeight: 700 }}>(You)</span>}
                          </td>
                          <td style={{ color: 'var(--text-muted)' }}>{e.cities ? e.cities.split(',')[0] : '—'}</td>
                          <td style={{ fontWeight: 700, color: 'var(--forest-600)' }}>{e.totalVolume?.toLocaleString()} L</td>
                          <td style={{ fontWeight: 700, color: 'var(--success)' }}>₹{e.totalSavings?.toLocaleString()}</td>
                          <td>{e.calculationCount} calc{e.calculationCount !== 1 ? 's' : ''}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </motion.div>
            )}
          </>
        )}

        {/* ── Footer ── */}
        <motion.div
          className="card"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ marginTop: '2rem', padding: '1.5rem 2rem', textAlign: 'center' }}
        >
          <h3 style={{ marginBottom: '0.5rem', fontSize: '0.95rem', fontWeight: 700 }}>
            🌍 Community Impact
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Together we're conserving water. {entries.reduce((s, e) => s + (e.totalVolume || 0), 0).toLocaleString()} liters saved by our community!
          </p>
        </motion.div>

      </div>
    </div>
  );
}
