import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import BASE_URL from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';

const SERVICES = ['All', 'installation', 'maintenance', 'design', 'consultation'];
const PRICE_RANGES = ['All', 'budget', 'mid', 'premium'];
const PRICE_LABELS = { budget: 'Budget', mid: 'Mid-range', premium: 'Premium' };
const PRICE_COLORS = { budget: 'var(--success)', mid: 'var(--warning)', premium: 'var(--teal-500)' };
const PRICE_ICONS  = { budget: '💚', mid: '💛', premium: '💎' };

/* Amazon materials for rainwater harvesting */
const AMAZON_MATERIALS = [
  {
    name: 'Water Storage Tanks',
    emoji: '🪣',
    description: 'Food-grade plastic and cement tanks',
    searchLink: 'https://www.amazon.in/s?k=water+storage+tank+rainwater+harvesting',
  },
  {
    name: 'Roof Gutters & Pipes',
    emoji: '🏗️',
    description: 'PVC and metal guttering systems',
    searchLink: 'https://www.amazon.in/s?k=roof+gutter+downpipe+rainwater',
  },
  {
    name: 'Filters & Screens',
    emoji: '🔍',
    description: 'Sediment and debris filters',
    searchLink: 'https://www.amazon.in/s?k=water+filter+sediment+rainwater+harvesting',
  },
  {
    name: 'Pumps & Accessories',
    emoji: '⚙️',
    description: 'Submersible and centrifugal pumps',
    searchLink: 'https://www.amazon.in/s?k=water+pump+submersible+rainwater',
  },
  {
    name: 'Fittings & Valves',
    emoji: '🔧',
    description: 'PVC fittings, pipes, and valves',
    searchLink: 'https://www.amazon.in/s?k=pvc+fittings+valves+water+system',
  },
  {
    name: 'Maintenance Kits',
    emoji: '🛠️',
    description: 'Cleaning and maintenance tools',
    searchLink: 'https://www.amazon.in/s?k=water+tank+cleaning+maintenance+kit',
  },
];

function StarRating({ rating }) {
  const stars = Math.round(rating);
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
      <span style={{ color: 'var(--amber-400)', fontSize: '0.85rem' }}>{'★'.repeat(stars)}{'☆'.repeat(5 - stars)}</span>
      <span style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.78rem' }}>({rating.toFixed(1)})</span>
    </span>
  );
}

function ProviderModal({ provider, onClose }) {
  if (!provider) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <motion.div
        className="modal-content"
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        onClick={e => e.stopPropagation()}
      >
        <button onClick={onClose} style={{
          position: 'absolute', top: '1.25rem', right: '1.25rem',
          width: 32, height: 32, borderRadius: 8,
          background: 'var(--bg2)', border: '1px solid var(--border)',
          cursor: 'pointer', fontSize: '0.9rem', color: 'var(--text-muted)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 700, transition: 'background 0.15s',
        }}>✕</button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '2rem' }}>
          {provider.logoUrl ? (
            <img src={provider.logoUrl} alt={provider.name}
              style={{ width: 64, height: 64, borderRadius: 16, objectFit: 'cover', border: '1px solid var(--border)', flexShrink: 0 }} />
          ) : (
            <div style={{
              width: 64, height: 64, borderRadius: 16, flexShrink: 0,
              background: 'linear-gradient(145deg,var(--forest-500),var(--forest-800))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.6rem', fontWeight: 900, color: '#fff',
              boxShadow: '0 4px 16px rgba(58,125,88,0.3)',
            }}>{provider.name[0]}</div>
          )}
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.3rem' }}>
              <h2 style={{ fontSize: '1.3rem', letterSpacing: '-0.02em' }}>{provider.name}</h2>
              {provider.verified && (
                <span style={{ fontSize: '0.72rem', color: '#065f46', background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 'var(--radius-full)', padding: '0.2rem 0.6rem', fontWeight: 700 }}>
                  ✓ Verified
                </span>
              )}
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>📍 {provider.city}, {provider.state}</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem', marginBottom: '1.75rem' }}>
          {[
            { label: 'Rating',      value: <StarRating rating={provider.rating || 0} /> },
            { label: 'Price Range', value: `${PRICE_ICONS[provider.priceRange] || ''} ${PRICE_LABELS[provider.priceRange] || provider.priceRange}` },
            { label: 'Phone',       value: provider.phone || 'N/A' },
            { label: 'Email',       value: provider.email || 'N/A' },
          ].map(({ label, value }) => (
            <div key={label} style={{ background: 'var(--bg2)', borderRadius: 'var(--radius-sm)', padding: '0.875rem', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem' }}>{label}</div>
              <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text)' }}>{value}</div>
            </div>
          ))}
        </div>

        <div style={{ marginBottom: '1.75rem' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.6rem' }}>Services</div>
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {(provider.services || []).map(s => (
              <span key={s} className="badge badge-blue" style={{ fontSize: '0.78rem' }}>{s}</span>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {provider.website && (
            <a href={provider.website} target="_blank" rel="noreferrer"
              className="btn btn-primary" style={{ justifyContent: 'center', padding: '0.875rem' }}>
              🌐 Visit Website
            </a>
          )}
          {provider.phone && (
            <a href={`tel:${provider.phone}`} className="btn btn-secondary"
              style={{ justifyContent: 'center', padding: '0.875rem' }}>
              📞 Call Now
            </a>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default function ProvidersPage() {
  const [searchParams] = useSearchParams();
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [service, setService] = useState('All');
  const [priceRange, setPriceRange] = useState('All');
  const [selected, setSelected] = useState(null);

  const loadProviders = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (city) params.set('city', city);
      if (service !== 'All') params.set('service', service);
      if (priceRange !== 'All') params.set('priceRange', priceRange);
      const { data } = await axios.get(`${BASE_URL}/api/providers?${params}`);
      setProviders(data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { loadProviders(); }, [city, service, priceRange]);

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
          <span className="section-eyebrow">Directory</span>
          <h1 style={{ letterSpacing: '-0.03em', marginBottom: '0.6rem' }}>Service Providers</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>Find verified rainwater harvesting experts near you</p>
        </motion.div>

        {/* Amazon Materials Section */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05 }}
          style={{ marginBottom: '3.5rem' }}
        >
          <div style={{
            background: 'linear-gradient(135deg,rgba(255,153,0,0.08),rgba(255,183,77,0.06))',
            border: '1px solid rgba(255,153,0,0.15)',
            borderRadius: 'var(--radius)',
            padding: '2rem 1.5rem',
          }}>
            <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                fontSize: '0.78rem', fontWeight: 700, color: 'var(--text)',
                background: 'rgba(255,153,0,0.12)', border: '1px solid rgba(255,153,0,0.25)',
                padding: '0.35rem 0.9rem', borderRadius: 'var(--radius-full)', textTransform: 'uppercase',
                letterSpacing: '0.05em', marginBottom: '1rem',
              }}>
                🛒 Shop on Amazon India
              </span>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>
                Materials & Supplies
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                Find all the materials you need for your rainwater harvesting system
              </p>
            </div>

            <div className="grid grid-3" style={{ gap: '1rem' }}>
              {AMAZON_MATERIALS.map((material, i) => (
                <motion.a
                  key={material.name}
                  href={material.searchLink}
                  target="_blank"
                  rel="noreferrer noopener"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.35 }}
                  style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center',
                    padding: '1.5rem 1.25rem', borderRadius: 'var(--radius-sm)',
                    background: 'var(--card-bg)', border: '1px solid var(--border)',
                    cursor: 'pointer', textDecoration: 'none',
                    transition: 'all 0.25s ease',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = 'var(--bg2)';
                    e.currentTarget.style.borderColor = 'rgba(255,153,0,0.3)';
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(255,153,0,0.12)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'var(--card-bg)';
                    e.currentTarget.style.borderColor = 'var(--border)';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <div style={{ fontSize: '2.2rem', marginBottom: '0.75rem' }}>{material.emoji}</div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.4rem', textAlign: 'center', color: 'var(--text)' }}>
                    {material.name}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', marginBottom: '0.75rem', lineHeight: 1.5 }}>
                    {material.description}
                  </div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--forest-600)', marginTop: 'auto' }}>
                    Browse on Amazon →
                  </div>
                </motion.a>
              ))}
            </div>

            <div style={{ marginTop: '1.75rem', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              💡 <strong>Tip:</strong> Compare prices and read reviews from verified buyers. Look for products with high ratings and sufficient inventory.
            </div>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.45 }}
          style={{ marginBottom: '2rem' }}
        >
          <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem', letterSpacing: '-0.02em' }}>Find Local Service Providers</h2>
          <div
            className="card"
            style={{ padding: '1.5rem' }}
          >
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ flex: '1 1 200px' }}>
                <label className="form-label">Search by City</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-subtle)', fontSize: '0.9rem' }}>🔍</span>
                  <input type="text" className="form-input" placeholder="e.g., Mumbai"
                    value={city} onChange={e => setCity(e.target.value)}
                    style={{ paddingLeft: '2.5rem' }} />
                </div>
              </div>
              <div style={{ flex: '1 1 150px' }}>
                <label className="form-label">Service Type</label>
                <select className="form-select" value={service} onChange={e => setService(e.target.value)}>
                  {SERVICES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                </select>
              </div>
              <div style={{ flex: '1 1 150px' }}>
                <label className="form-label">Price Range</label>
                <select className="form-select" value={priceRange} onChange={e => setPriceRange(e.target.value)}>
                  {PRICE_RANGES.map(p => <option key={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
                </select>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Results count */}
        {!loading && providers.length > 0 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 500, marginBottom: '1.25rem' }}
          >
            {providers.length} provider{providers.length !== 1 ? 's' : ''} found
          </motion.p>
        )}

        {loading ? <LoadingSpinner /> : providers.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
            <p style={{ color: 'var(--text-muted)' }}>No providers found. Try different filters.</p>
          </div>
        ) : (
          <div className="grid grid-3">
            {providers.map((p, i) => (
              <motion.div
                key={p._id}
                className="card"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04, duration: 0.45 }}
                onClick={() => setSelected(p)}
                style={{ cursor: 'pointer', padding: '1.75rem' }}
              >
                {/* Card header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', marginBottom: '1.25rem' }}>
                  {p.logoUrl ? (
                    <img src={p.logoUrl} alt={p.name}
                      style={{ width: 46, height: 46, borderRadius: 12, objectFit: 'cover', flexShrink: 0, border: '1px solid var(--border)' }} />
                  ) : (
                    <div style={{
                      width: 46, height: 46, borderRadius: 12, flexShrink: 0,
                      background: 'linear-gradient(145deg,var(--forest-400),var(--forest-700))',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '1.15rem', fontWeight: 900, color: '#fff',
                    }}>{p.name[0]}</div>
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <h3 style={{ fontSize: '0.95rem', marginBottom: '0.1rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</h3>
                      {p.verified && <span style={{ color: 'var(--success)', fontSize: '0.72rem', fontWeight: 700, flexShrink: 0 }}>✓</span>}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500 }}>📍 {p.city}</div>
                  </div>
                </div>

                {/* Service tags */}
                <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                  {(p.services || []).slice(0, 3).map(s => (
                    <span key={s} className="badge badge-blue" style={{ fontSize: '0.7rem' }}>{s}</span>
                  ))}
                </div>

                {/* Bottom row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.875rem', borderTop: '1px solid var(--border)' }}>
                  <StarRating rating={p.rating || 0} />
                  <span style={{
                    fontSize: '0.75rem', fontWeight: 700,
                    color: PRICE_COLORS[p.priceRange] || 'var(--text-muted)',
                  }}>
                    {PRICE_ICONS[p.priceRange]} {PRICE_LABELS[p.priceRange] || p.priceRange}
                  </span>
                </div>

                <div style={{ marginTop: '0.875rem', fontSize: '0.82rem', color: 'var(--forest-600)', fontWeight: 700, textAlign: 'right' }}>
                  View Details →
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {selected && <ProviderModal provider={selected} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </div>
  );
}
