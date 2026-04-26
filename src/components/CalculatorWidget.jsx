import React, { useState, forwardRef } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import BASE_URL from '../utils/api';

const ROOF_MATERIALS = [
  { value: 'concrete', label: 'Concrete / RCC',        icon: '🏗️', coefficient: 0.80 },
  { value: 'tiles',    label: 'Clay / Mangalore Tiles', icon: '🏠', coefficient: 0.85 },
  { value: 'turf',     label: 'Turf / Grass / Gravel', icon: '🌿', coefficient: 0.10 },
];

const STEP_LABELS = ['Location & Roof', 'Household Data', 'Review'];

function FeasibilityBadge({ result }) {
  const map = {
    'GO':      { label: 'GO — Highly Feasible',       cls: 'badge-go',      dot: 'var(--success)' },
    'PARTIAL': { label: 'PARTIAL — Moderately Feasible', cls: 'badge-partial', dot: 'var(--warning)' },
    'NO-GO':   { label: 'NO-GO — Not Feasible',       cls: 'badge-nogo',    dot: 'var(--danger)' },
  };
  const b = map[result] || map['NO-GO'];
  return (
    <span className={`badge ${b.cls}`} style={{ fontSize: '0.95rem', padding: '0.5rem 1.25rem', fontWeight: 700 }}>
      <span style={{ width: 8, height: 8, borderRadius: '50%', background: b.dot, display: 'inline-block' }} />
      {b.label}
    </span>
  );
}

const slideVariants = {
  enter: (dir) => ({ x: dir > 0 ? 40 : -40, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? -40 : 40, opacity: 0 }),
};

const CalculatorWidget = forwardRef(function CalculatorWidget({ compact = false }, ref) {
  const { user, getAuthHeader } = useAuth();
  const [step, setStep] = useState(1);
  const [dir, setDir] = useState(1);
  const [form, setForm] = useState({
    city: '', lat: '', lng: '',
    annualRainfall: '', manualRainfall: '',
    roofArea: '', roofMaterial: 'concrete',
    numPeople: 4, dailyConsumption: 135, drySpellDays: 150,
  });
  const [fetchingRain, setFetchingRain] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [result, setResult] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [searchTimeout, setSearchTimeout] = useState(null);

  const fetchRainfall = async () => {
    if (!form.lat || !form.lng) { toast.error('Please select a city first'); return; }
    setFetchingRain(true);
    try {
      const { data } = await axios.get(`${BASE_URL}/api/calculator/rainfall?lat=${form.lat}&lng=${form.lng}`);
      setForm(p => ({ ...p, annualRainfall: data.annualRainfall }));
      toast.success(`Fetched: ${data.annualRainfall}mm rainfall/year`);
    } catch {
      toast.error('Failed to fetch rainfall. You can enter manually.');
    } finally {
      setFetchingRain(false);
    }
  };

  const handleCitySearch = async (val) => {
    setForm(p => ({ ...p, city: val, lat: '', lng: '' }));
    clearTimeout(searchTimeout);
    if (val.length < 2) { setSuggestions([]); return; }
    const t = setTimeout(async () => {
      try {
        const { data } = await axios.get(`${BASE_URL}/api/calculator/geocode?name=${encodeURIComponent(val)}`);
        setSuggestions(data.slice(0, 5));
      } catch {}
    }, 400);
    setSearchTimeout(t);
  };

  const selectCity = (city) => {
    setForm(p => ({ ...p, city: `${city.name}, ${city.country}`, lat: city.latitude, lng: city.longitude }));
    setSuggestions([]);
  };

  const handleCalculate = async () => {
    const rainfall = parseInt(form.annualRainfall || form.manualRainfall);
    if (!rainfall || !form.roofArea) { toast.error('Missing roof area or rainfall'); return; }
    setCalculating(true);
    try {
      const payload = {
        roofArea: parseFloat(form.roofArea), roofMaterial: form.roofMaterial,
        annualRainfall: rainfall, numPeople: parseInt(form.numPeople),
        dailyConsumption: parseFloat(form.dailyConsumption),
        drySpellDays: parseInt(form.drySpellDays), city: form.city,
      };
      const { data } = await axios.post(`${BASE_URL}/api/calculator/calculate`, payload, { headers: getAuthHeader() });
      setResult(data);
      toast.success(data.logId ? 'Calculation saved! ✅' : 'Results calculated (login to save)');
      setTimeout(() => document.getElementById('results-widget')?.scrollIntoView({ behavior: 'smooth' }), 100);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Calculation failed');
    } finally {
      setCalculating(false);
    }
  };

  const goTo = (n) => { setDir(n > step ? 1 : -1); setStep(n); };

  const rainVal = parseInt(form.annualRainfall || form.manualRainfall) || 0;
  const material = ROOF_MATERIALS.find(m => m.value === form.roofMaterial);
  const storagePreview = parseInt(form.drySpellDays || 0) * parseFloat(form.dailyConsumption || 0) * parseInt(form.numPeople || 0);

  return (
    <div ref={ref} style={{ padding: '3rem 0 5rem', background: 'var(--bg)' }}>
      <div className="container" style={{ maxWidth: 760 }}>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          style={{ textAlign: 'center', marginBottom: '2.75rem' }}
        >
          <span className="section-eyebrow">V = R × A × k</span>
          <h1 style={{ letterSpacing: '-0.03em', marginBottom: '0.5rem' }}>Rainwater Calculator</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
            Calculate your rooftop's harvesting potential in minutes
          </p>
        </motion.div>

        {/* Step progress */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem', padding: '0 0.5rem' }}>
          {STEP_LABELS.map((label, i) => {
            const n = i + 1;
            const active = step === n;
            const done = step > n;
            return (
              <React.Fragment key={n}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: done ? 'pointer' : 'default' }}
                  onClick={() => done && goTo(n)}>
                  <motion.div
                    animate={{
                      background: done
                        ? 'linear-gradient(145deg,var(--forest-400),var(--forest-600))'
                        : active
                        ? 'linear-gradient(145deg,var(--forest-500),var(--forest-700))'
                        : 'var(--bg3)',
                      scale: active ? 1.05 : 1,
                    }}
                    transition={{ duration: 0.3 }}
                    style={{
                      width: 34, height: 34, borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 800, fontSize: '0.82rem',
                      color: done || active ? '#fff' : 'var(--text-muted)',
                      boxShadow: active ? '0 2px 12px rgba(58,125,88,0.35)' : 'none',
                      flexShrink: 0,
                    }}
                  >
                    {done ? '✓' : n}
                  </motion.div>
                  <span style={{
                    fontWeight: active ? 700 : 500,
                    color: active ? 'var(--forest-700)' : done ? 'var(--forest-500)' : 'var(--text-subtle)',
                    fontSize: '0.875rem',
                  }} className="hide-mobile">{label}</span>
                </div>
                {i < 2 && (
                  <div style={{ flex: 1, height: 2, margin: '0 0.75rem',
                    background: done ? 'var(--forest-400)' : 'var(--border-mid)',
                    borderRadius: 2, transition: 'background 0.4s' }} />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Step card */}
        <div style={{ position: 'relative', overflow: 'hidden' }}>
          <AnimatePresence mode="wait" custom={dir}>
            <motion.div
              key={step}
              custom={dir}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="card" style={{ padding: '2.5rem', boxShadow: 'var(--shadow-lg)' }}>

                {/* ─── STEP 1 ─── */}
                {step === 1 && (
                  <div>
                    <h2 style={{ marginBottom: '0.4rem', fontSize: '1.3rem', letterSpacing: '-0.02em' }}>Location & Roof Details</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '2rem' }}>
                      Tell us where you are and what your roof looks like
                    </p>

                    <div className="form-group" style={{ position: 'relative' }}>
                      <label className="form-label" htmlFor="city-input-widget">City Name</label>
                      <input id="city-input-widget" type="text" className="form-input"
                        placeholder="Type city name (e.g., Mumbai)"
                        value={form.city}
                        onChange={e => handleCitySearch(e.target.value)} />
                      {suggestions.length > 0 && (
                        <div style={{
                          position: 'absolute', zIndex: 99, top: '100%', left: 0, right: 0, marginTop: 4,
                          background: 'var(--card-bg-solid)', border: '1px solid var(--border-mid)',
                          borderRadius: 'var(--radius-sm)', boxShadow: 'var(--shadow-md)', overflow: 'hidden',
                        }}>
                          {suggestions.map((s, i) => (
                            <button key={i} onClick={() => selectCity(s)} style={{
                              width: '100%', padding: '0.7rem 1rem', textAlign: 'left',
                              background: 'none', border: 'none', cursor: 'pointer',
                              borderBottom: i < suggestions.length - 1 ? '1px solid var(--border)' : 'none',
                              fontFamily: 'var(--font-sans)', color: 'var(--text)', fontWeight: 500, fontSize: '0.875rem',
                              transition: 'background 0.15s',
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg2)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'none'}>
                              <span style={{ color: 'var(--forest-400)', marginRight: '0.5rem' }}>📍</span>
                              {s.name}{s.admin1 ? `, ${s.admin1}` : ''}, {s.country}
                              {s.latitude && <span style={{ color: 'var(--text-subtle)', fontSize: '0.78rem', marginLeft: '0.5rem' }}>
                                ({s.latitude.toFixed(2)}, {s.longitude.toFixed(2)})
                              </span>}
                            </button>
                          ))}
                        </div>
                      )}
                      {form.lat && (
                        <div className="form-hint" style={{ color: 'var(--success)', fontWeight: 600 }}>
                          ✓ Coordinates set: {parseFloat(form.lat).toFixed(4)}, {parseFloat(form.lng).toFixed(4)}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end', marginBottom: '1.25rem' }}>
                      <div style={{ flex: 1 }}>
                        <label className="form-label">Annual Rainfall (mm)</label>
                        <input type="number" className="form-input"
                          placeholder="Auto-fetch or enter manually"
                          value={form.annualRainfall || form.manualRainfall}
                          onChange={e => setForm(p => ({ ...p, manualRainfall: e.target.value, annualRainfall: '' }))} />
                      </div>
                      <button className="btn btn-secondary" onClick={fetchRainfall}
                        disabled={fetchingRain || !form.lat} style={{ whiteSpace: 'nowrap', flexShrink: 0, height: 44 }}>
                        {fetchingRain
                          ? <><span style={{ width: 14, height: 14, border: '2px solid var(--border-mid)', borderTop: '2px solid var(--forest-500)', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} /> Fetching</>
                          : '🌦️ Fetch Rainfall'}
                      </button>
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="roof-area-widget">Roof Area (m²)</label>
                      <input id="roof-area-widget" type="number" className="form-input"
                        placeholder="e.g., 100"
                        value={form.roofArea}
                        onChange={e => setForm(p => ({ ...p, roofArea: e.target.value }))} />
                      <div className="form-hint">Measure the horizontal footprint of your roof</div>
                    </div>

                    <div className="form-group" style={{ marginBottom: '2rem' }}>
                      <label className="form-label">Roof Material</label>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.75rem' }}>
                        {ROOF_MATERIALS.map(m => (
                          <button key={m.value} type="button" onClick={() => setForm(p => ({ ...p, roofMaterial: m.value }))}
                            style={{
                              padding: '1rem 0.75rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', textAlign: 'center',
                              border: `1.5px solid ${form.roofMaterial === m.value ? 'var(--forest-500)' : 'var(--border-mid)'}`,
                              background: form.roofMaterial === m.value ? 'rgba(58,125,88,0.08)' : 'rgba(255,255,255,0.7)',
                              fontFamily: 'var(--font-sans)', fontWeight: 600, color: 'var(--text)',
                              transition: 'all 0.2s', boxShadow: form.roofMaterial === m.value ? '0 0 0 3px rgba(58,125,88,0.12)' : 'none',
                            }}>
                            <div style={{ fontSize: '1.4rem', marginBottom: '0.4rem' }}>{m.icon}</div>
                            <div style={{ fontSize: '0.78rem', lineHeight: 1.3, color: 'var(--text-secondary)' }}>{m.label}</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--forest-500)', fontWeight: 700, marginTop: '0.3rem' }}>k = {m.coefficient}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <button className="btn btn-primary" onClick={() => {
                      if (!form.roofArea) { toast.error('Enter roof area'); return; }
                      if (!rainVal) { toast.error('Fetch or enter annual rainfall'); return; }
                      goTo(2);
                    }} style={{ width: '100%', padding: '0.875rem' }}>
                      Next: Household Data →
                    </button>
                  </div>
                )}

                {/* ─── STEP 2 ─── */}
                {step === 2 && (
                  <div>
                    <h2 style={{ marginBottom: '0.4rem', fontSize: '1.3rem', letterSpacing: '-0.02em' }}>Household Data</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '2rem' }}>
                      Help us estimate your water demand and storage needs
                    </p>

                    <div className="form-group">
                      <label className="form-label" htmlFor="num-people-widget">Number of People in Household</label>
                      <input id="num-people-widget" type="number" className="form-input"
                        min="1" max="50" value={form.numPeople}
                        onChange={e => setForm(p => ({ ...p, numPeople: e.target.value }))} />
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="daily-consumption-widget">Daily Consumption per Person (Liters)</label>
                      <input id="daily-consumption-widget" type="number" className="form-input"
                        min="10" value={form.dailyConsumption}
                        onChange={e => setForm(p => ({ ...p, dailyConsumption: e.target.value }))} />
                      <div className="form-hint">WHO standard is 135 L/person/day</div>
                    </div>

                    <div className="form-group" style={{ marginBottom: '1.75rem' }}>
                      <label className="form-label" htmlFor="dry-spell-widget">Longest Dry Spell in Your Area (Days)</label>
                      <input id="dry-spell-widget" type="number" className="form-input"
                        min="1" max="365" value={form.drySpellDays}
                        onChange={e => setForm(p => ({ ...p, drySpellDays: e.target.value }))} />
                      <div className="form-hint">Maharashtra average: 150 days (Oct–May)</div>
                    </div>

                    {/* Live storage preview */}
                    <div style={{
                      background: 'linear-gradient(135deg,rgba(58,125,88,0.08),rgba(20,184,166,0.06))',
                      border: '1px solid rgba(58,125,88,0.18)',
                      borderRadius: 'var(--radius-sm)', padding: '1.25rem 1.5rem', marginBottom: '2rem',
                    }}>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                        Estimated Storage Needed
                      </div>
                      <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--forest-600)', letterSpacing: '-0.04em' }}>
                        {storagePreview.toLocaleString()} L
                      </div>
                      <div style={{ color: 'var(--text-subtle)', fontSize: '0.8rem', marginTop: '0.25rem' }}>
                        {form.drySpellDays} days × {form.dailyConsumption} L × {form.numPeople} people
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.875rem' }}>
                      <button className="btn btn-secondary" onClick={() => goTo(1)} style={{ flexShrink: 0 }}>← Back</button>
                      <button className="btn btn-primary" onClick={() => goTo(3)} style={{ flex: 1, padding: '0.875rem' }}>
                        Next: Review →
                      </button>
                    </div>
                  </div>
                )}

                {/* ─── STEP 3 ─── */}
                {step === 3 && (
                  <div>
                    <h2 style={{ marginBottom: '0.4rem', fontSize: '1.3rem', letterSpacing: '-0.02em' }}>Review & Calculate</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '2rem' }}>
                      Confirm your inputs before running the calculation
                    </p>

                    <div style={{
                      background: 'var(--bg2)', borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-mid)', marginBottom: '2rem', overflow: 'hidden',
                    }}>
                      {[
                        { label: 'City', value: form.city || 'Not specified' },
                        { label: 'Annual Rainfall', value: `${rainVal} mm/year` },
                        { label: 'Roof Area', value: `${form.roofArea} m²` },
                        { label: 'Roof Material', value: `${material?.label} (k = ${material?.coefficient})` },
                        { label: 'Household Size', value: `${form.numPeople} people` },
                        { label: 'Daily Consumption', value: `${form.dailyConsumption} L/person` },
                        { label: 'Dry Spell Duration', value: `${form.drySpellDays} days` },
                      ].map(({ label, value }, i, arr) => (
                        <div key={label} style={{
                          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                          padding: '0.875rem 1.25rem',
                          borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none',
                        }}>
                          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>{label}</span>
                          <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text)', textAlign: 'right', maxWidth: '60%' }}>{value}</span>
                        </div>
                      ))}
                    </div>

                    <div style={{ display: 'flex', gap: '0.875rem' }}>
                      <button className="btn btn-secondary" onClick={() => goTo(2)} style={{ flexShrink: 0 }}>← Back</button>
                      <button className="btn btn-success" onClick={handleCalculate}
                        disabled={calculating} style={{ flex: 1, padding: '0.875rem', fontSize: '0.975rem', fontWeight: 700 }}>
                        {calculating ? (
                          <><span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTop: '2px solid #fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} /> Calculating...</>
                        ) : '🚀 Calculate Now'}
                      </button>
                    </div>
                  </div>
                )}

              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* ─── RESULTS ─── */}
        <AnimatePresence>
          {result && (
            <motion.div
              id="results-widget"
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              style={{ marginTop: '2.5rem' }}
            >
              <div className="card" style={{ padding: '2.5rem', boxShadow: 'var(--shadow-xl)', borderTop: '3px solid var(--forest-500)' }}>
                <h2 style={{ marginBottom: '2rem', textAlign: 'center', letterSpacing: '-0.03em' }}>Your Results</h2>

                <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                  <FeasibilityBadge result={result.feasibilityResult} />
                </div>

                <div className="grid grid-2" style={{ gap: '1rem', marginBottom: '2rem' }}>
                  {[
                    { icon: '💧', label: 'Harvest Volume',   value: `${result.harvestVolume?.toLocaleString()} L/yr`,   color: 'var(--forest-600)' },
                    { icon: '🪣', label: 'Storage Required', value: `${result.storageCapacity?.toLocaleString()} L`,    color: 'var(--teal-500)' },
                    { icon: '💰', label: 'Annual Savings',   value: `₹${result.annualSavings?.toLocaleString()}`,        color: 'var(--success)' },
                    { icon: '📅', label: 'Payback Period',   value: `${result.paybackPeriod} years`,                    color: 'var(--warning)' },
                    { icon: '🏗️', label: 'Install Cost',     value: `₹${result.installationCost?.toLocaleString()}`,    color: 'var(--text-muted)' },
                    { icon: '📐', label: 'Runoff Coefficient', value: `k = ${result.runoffCoefficient}`,                color: 'var(--forest-500)' },
                  ].map(({ icon, label, value, color }) => (
                    <div key={label} style={{
                      display: 'flex', alignItems: 'center', gap: '1rem',
                      padding: '1.1rem 1.25rem', background: 'var(--bg2)',
                      borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)',
                    }}>
                      <div style={{
                        width: 42, height: 42, borderRadius: 12, flexShrink: 0,
                        background: `${color}15`, display: 'flex', alignItems: 'center',
                        justifyContent: 'center', fontSize: '1.2rem',
                      }}>{icon}</div>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</div>
                        <div style={{ fontSize: '1.15rem', fontWeight: 800, color, letterSpacing: '-0.02em' }}>{value}</div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Progress bar */}
                <div style={{ marginBottom: '2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                    <span>Harvest: {result.harvestVolume?.toLocaleString()} L</span>
                    <span>Required: {result.storageCapacity?.toLocaleString()} L</span>
                  </div>
                  <div className="progress-track">
                    <motion.div
                      className="progress-fill"
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, (result.harvestVolume / result.storageCapacity) * 100)}%` }}
                      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                      style={{
                        background: result.feasibilityResult === 'GO'
                          ? 'linear-gradient(90deg,var(--forest-400),var(--emerald-400))'
                          : result.feasibilityResult === 'PARTIAL'
                          ? 'linear-gradient(90deg,var(--amber-400),var(--warning))'
                          : 'linear-gradient(90deg,var(--red-400),var(--danger))',
                      }}
                    />
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.35rem', fontWeight: 500 }}>
                    {Math.round((result.harvestVolume / result.storageCapacity) * 100)}% of annual demand can be met
                  </div>
                </div>

                {/* Recommendation */}
                <div style={{
                  background: 'rgba(58,125,88,0.07)', border: '1px solid rgba(58,125,88,0.18)',
                  borderRadius: 'var(--radius-sm)', padding: '1.25rem 1.5rem', marginBottom: '2rem',
                }}>
                  <div style={{ fontWeight: 700, marginBottom: '0.6rem', color: 'var(--forest-600)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    💡 Recommendation
                  </div>
                  <p style={{ color: 'var(--text)', lineHeight: 1.8, fontSize: '0.95rem' }}>{result.recommendation}</p>
                </div>

                <div style={{ display: 'flex', gap: '0.875rem', flexWrap: 'wrap' }}>
                  {!user && <Link to="/login" className="btn btn-secondary">🔐 Login to Save</Link>}
                  <Link to={`/providers?city=${encodeURIComponent(form.city)}`} className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                    🏢 Find Providers Near Me →
                  </Link>
                  <button className="btn btn-secondary" onClick={() => {
                    setResult(null); setStep(1); setDir(1);
                    setForm({ city:'',lat:'',lng:'',annualRainfall:'',manualRainfall:'',roofArea:'',roofMaterial:'concrete',numPeople:4,dailyConsumption:135,drySpellDays:150 });
                  }}>🔄 New Calculation</button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
});

export default CalculatorWidget;
