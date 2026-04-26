import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Legend,
} from 'recharts';
import { MapContainer, TileLayer, CircleMarker, Tooltip as MapTooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/Badge';
import LoadingSpinner from '../components/LoadingSpinner';
import BASE_URL from '../utils/api';

const COLOR_MAP = { GO: '#10b981', PARTIAL: '#fbbf24', 'NO-GO': '#f87171' };

function StatBlock({ icon, label, value, color = 'var(--forest-600)', delay = 0 }) {
  return (
    <motion.div
      className="card"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      style={{ padding: '1.75rem' }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div style={{
          width: 42, height: 42, borderRadius: 12,
          background: `${color}18`, border: `1px solid ${color}28`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem',
        }}>{icon}</div>
      </div>
      <div style={{ fontSize: '1.875rem', fontWeight: 900, color, letterSpacing: '-0.04em', lineHeight: 1 }}>{value}</div>
      <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', fontWeight: 500, marginTop: '0.4rem' }}>{label}</div>
    </motion.div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--card-bg-solid)', border: '1px solid var(--border-mid)',
      borderRadius: 10, padding: '0.75rem 1rem', boxShadow: 'var(--shadow-md)',
      fontSize: '0.82rem', fontFamily: 'var(--font-sans)',
    }}>
      <div style={{ fontWeight: 700, marginBottom: '0.4rem', color: 'var(--text)' }}>{label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ color: p.color, fontWeight: 600 }}>
          {p.name}: {p.value?.toLocaleString()}
        </div>
      ))}
    </div>
  );
};

export default function DashboardPage() {
  const { user, getAuthHeader } = useAuth();
  const [logs, setLogs] = useState([]);
  const [myRank, setMyRank] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [logsRes, rankRes] = await Promise.all([
          axios.get(`${BASE_URL}/api/calculator/history`, { headers: getAuthHeader() }),
          axios.get(`${BASE_URL}/api/leaderboard/me`, { headers: getAuthHeader() }),
        ]);
        setLogs(logsRes.data || []);
        setMyRank(rankRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const totalVolume = logs.reduce((s, l) => s + (l.harvestVolume || 0), 0);
  const totalSavings = logs.reduce((s, l) => s + (l.annualSavings || 0), 0);

  const chartData = logs.slice(0, 12).reverse().map((l) => ({
    name: new Date(l.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
    Volume: l.harvestVolume,
    Savings: Math.round(l.annualSavings),
  }));

  const cityMap = {};
  logs.forEach(l => {
    if (l.city) {
      if (!cityMap[l.city]) cityMap[l.city] = { city: l.city, count: 0, volume: 0, feasibility: l.feasibilityResult };
      cityMap[l.city].count++;
      cityMap[l.city].volume += l.harvestVolume || 0;
    }
  });
  const cityMarkers = Object.values(cityMap);

  if (loading) return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <LoadingSpinner text="Loading your dashboard..." />
    </div>
  );

  return (
    <div style={{ padding: '2.75rem 0 5rem', background: 'var(--bg)', minHeight: '85vh' }}>
      <div className="container">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}
        >
          <div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.3rem' }}>
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
            <h1 style={{ letterSpacing: '-0.03em', marginBottom: '0.2rem' }}>
              Welcome back, {user?.name?.split(' ')[0]} 👋
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Here's your water conservation impact</p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            {myRank?.badge && <Badge badge={myRank.badge} size="lg" />}
            {myRank?.rank && (
              <div style={{
                background: 'linear-gradient(145deg,var(--forest-500),var(--forest-700))',
                color: '#fff', borderRadius: 'var(--radius-full)',
                padding: '0.45rem 1.1rem', fontWeight: 800, fontSize: '0.9rem',
                boxShadow: '0 2px 12px rgba(58,125,88,0.3)',
              }}>
                🏆 Rank #{myRank.rank}
              </div>
            )}
          </div>
        </motion.div>

        {/* ── Impact cards ── */}
        <div className="grid grid-3" style={{ marginBottom: '1.75rem' }}>
          <StatBlock icon="💧" label="Total Volume Harvested" value={`${totalVolume.toLocaleString()} L`} color="var(--forest-600)" delay={0} />
          <StatBlock icon="💰" label="Total Estimated Savings" value={`₹${Math.round(totalSavings).toLocaleString()}`} color="var(--success)" delay={0.08} />
          <StatBlock icon="📊" label="Calculations Made" value={logs.length} color="var(--teal-500)" delay={0.16} />
        </div>

        {logs.length > 0 ? (
          <>
            {/* ── Area Chart ── */}
            <motion.div
              className="card"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              style={{ marginBottom: '1.75rem', padding: '2rem' }}
            >
              <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ letterSpacing: '-0.02em', marginBottom: '0.2rem' }}>Conservation Over Time</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Harvest volume from recent calculations</p>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={chartData} margin={{ left: -10, right: 8 }}>
                  <defs>
                    <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--forest-500)" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="var(--forest-500)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="Volume" stroke="var(--forest-500)" fill="url(#volGrad)" strokeWidth={2.5} name="Volume (L)" dot={false} activeDot={{ r: 5, fill: 'var(--forest-500)' }} />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>

            {/* ── Table ── */}
            <motion.div
              className="card"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.28, duration: 0.5 }}
              style={{ marginBottom: '1.75rem', padding: 0, overflow: 'hidden' }}
            >
              <div style={{ padding: '1.75rem 2rem 1.25rem' }}>
                <h3 style={{ letterSpacing: '-0.02em', marginBottom: '0.2rem' }}>Recent Calculations</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Your last {Math.min(10, logs.length)} entries</p>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      {['Date', 'City', 'Roof Area', 'Volume (L)', 'Savings (₹)', 'Result'].map(h => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {logs.slice(0, 10).map((l) => (
                      <tr key={l._id}>
                        <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                          {new Date(l.createdAt).toLocaleDateString('en-IN')}
                        </td>
                        <td style={{ fontWeight: 500 }}>{l.city || '—'}</td>
                        <td>{l.roofArea} m²</td>
                        <td style={{ fontWeight: 700, color: 'var(--forest-600)' }}>{l.harvestVolume?.toLocaleString()}</td>
                        <td style={{ fontWeight: 700, color: 'var(--success)' }}>₹{Math.round(l.annualSavings)?.toLocaleString()}</td>
                        <td>
                          <span className={`badge badge-${l.feasibilityResult === 'GO' ? 'go' : l.feasibilityResult === 'PARTIAL' ? 'partial' : 'nogo'}`}>
                            {l.feasibilityResult}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </>
        ) : (
          <motion.div
            className="card"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            style={{ textAlign: 'center', padding: '4rem 2rem' }}
          >
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🌧️</div>
            <h3 style={{ marginBottom: '0.6rem' }}>No calculations yet</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', maxWidth: 360, margin: '0 auto 2rem' }}>
              Run your first calculation to see your conservation impact here
            </p>
            <a href="/calculator" className="btn btn-primary">🧮 Calculate Now</a>
          </motion.div>
        )}

        {/* ── Map Panel ── */}
        {cityMarkers.length > 0 && (
          <motion.div
            className="card"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.36, duration: 0.5 }}
            style={{ padding: 0, overflow: 'hidden' }}
          >
            <div style={{ padding: '1.75rem 2rem 1.25rem' }}>
              <h3 style={{ letterSpacing: '-0.02em', marginBottom: '0.2rem' }}>Calculations on Map</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Geographic spread of your harvest data</p>
            </div>
            <div style={{ height: 380, borderTop: '1px solid var(--border)' }}>
              <MapContainer center={[20.5937, 78.9629]} zoom={4} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; OpenStreetMap contributors'
                />
                {logs.filter(l => l.city).slice(0, 20).map((l, i) => (
                  <CircleMarker key={i} center={[19.07, 72.87]}
                    radius={Math.max(6, Math.min(20, (l.harvestVolume || 1000) / 5000))}
                    pathOptions={{ color: COLOR_MAP[l.feasibilityResult] || 'var(--forest-500)', fillOpacity: 0.7 }}>
                    <MapTooltip>
                      <div style={{ fontFamily: 'var(--font-sans)', fontSize: '0.82rem' }}>
                        <strong>{l.city}</strong><br />
                        Volume: {l.harvestVolume?.toLocaleString()} L<br />
                        Result: {l.feasibilityResult}
                      </div>
                    </MapTooltip>
                  </CircleMarker>
                ))}
              </MapContainer>
            </div>
          </motion.div>
        )}

      </div>
    </div>
  );
}
