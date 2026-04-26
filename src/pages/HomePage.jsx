import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import RainCanvas from '../components/RainCanvas';
import CalculatorWidget from '../components/CalculatorWidget';
import { useRipple } from '../hooks/useRipple';

/* ── Animated counter ───────────────────────────────────────── */
function AnimatedCounter({ target, duration = 2200, suffix = '', prefix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        let start = 0;
        const step = target / (duration / 16);
        const timer = setInterval(() => {
          start += step;
          if (start >= target) { setCount(target); clearInterval(timer); }
          else setCount(Math.floor(start));
        }, 16);
        observer.disconnect();
        return () => clearInterval(timer);
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, duration]);

  return <span ref={ref}>{prefix}{count.toLocaleString()}{suffix}</span>;
}

/* ── Stagger variants ───────────────────────────────────────── */
const stagger = {
  container: {
    hidden: {},
    show: { transition: { staggerChildren: 0.12 } },
  },
  item: {
    hidden: { opacity: 0, y: 28 },
    show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] } },
  },
};

/* ── Feature cards data ─────────────────────────────────────── */
const HOW_STEPS = [
  { step: '01', icon: '📝', title: 'Enter Details', desc: 'Roof area, material, location, and household size.' },
  { step: '02', icon: '⚡', title: 'Get Calculation', desc: 'Instant harvest volume, storage needs, and ROI.' },
  { step: '03', icon: '🏢', title: 'Find Providers', desc: 'Connect with verified local installation experts.' },
  { step: '04', icon: '🏆', title: 'Join Leaderboard', desc: 'Track your impact and compete with your community.' },
];

const SDG_STATS = [
  { n: '2.2B', l: 'Without safe water' },
  { n: '40%', l: 'Global water scarcity' },
  { n: '80L', l: 'Daily need per person' },
  { n: '₹6/kL', l: 'Avg tariff in India' },
];

/* ═══════════════════════════════════════════════════════════════
   HomePage
═══════════════════════════════════════════════════════════════ */
export default function HomePage() {
  const [stats] = useState({ users: 1247, savings: 385000, cities: 42 });
  const heroRef = useRef(null);
  const calculatorRef = useRef(null);
  const ripple = useRipple();

  // Parallax: move bg slightly on scroll
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '20%']);

  return (
    <div onClick={ripple}>

      {/* ══════════════════════════════════════════════════════
          HERO
      ══════════════════════════════════════════════════════ */}
      <section
        ref={heroRef}
        style={{
          position: 'relative',
          /* overflow NOT set here — clipping bg layers via wrapper below,
             leaving the h1/text completely unconstrained */
          minHeight: '100vh',
          marginTop: -66,
          display: 'flex',
          alignItems: 'center',
        }}
      >
        {/* ── Background clip wrapper (overflow:hidden lives HERE, not on section) ── */}
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', zIndex: 0 }}>
          {/* Parallax background image */}
          <motion.div
            style={{
              position: 'absolute',
              inset: '-10%',
              backgroundImage: 'url(/rain-hero.png)',
              backgroundSize: 'cover',
              backgroundPosition: 'center center',
              y: bgY,
            }}
          />

          {/* Dark gradient overlay */}
          <div style={{
            position: 'absolute', inset: 0,
            background:
              'linear-gradient(to bottom,' +
              'rgba(4,14,9,0.55) 0%,' +
              'rgba(4,14,9,0.38) 38%,' +
              'rgba(4,14,9,0.65) 72%,' +
              'rgba(4,14,9,0.88) 100%)',
          }} />

          {/* Canvas rain */}
          <RainCanvas intensity={110} opacity={0.45} />

          {/* Glow orb — right */}
          <div style={{
            position: 'absolute', right: '-8%', top: '5%',
            width: 700, height: 700, borderRadius: '50%',
            background: 'radial-gradient(circle,rgba(34,197,100,0.10) 0%,transparent 68%)',
            pointerEvents: 'none',
          }} />

          {/* Glow orb — left-bottom */}
          <div style={{
            position: 'absolute', left: '-12%', bottom: '-8%',
            width: 560, height: 560, borderRadius: '50%',
            background: 'radial-gradient(circle,rgba(20,184,166,0.12) 0%,transparent 65%)',
            pointerEvents: 'none',
          }} />
        </div>
        {/* ─────────────────────────────────────────────────────── */}

        {/* ── Hero content ── */}
        <div className="container" style={{ position: 'relative', zIndex: 10, padding: '132px 1.5rem 7rem' }}>
          <motion.div
            variants={stagger.container}
            initial="hidden"
            animate="show"
            style={{ maxWidth: 700 }}
          >
            {/* Eyebrow */}
            <motion.div variants={stagger.item}>
              <span className="hero-eyebrow">
                💧 SDG 6 — Clean Water &amp; Sanitation
              </span>
            </motion.div>

            {/* Headline — overflow:visible is critical; clip lives on bg wrapper above */}
            <motion.h1
              variants={stagger.item}
              style={{
                fontSize: 'clamp(2.8rem,7.5vw,5.2rem)',
                fontWeight: 900,
                color: '#fff',
                lineHeight: 1.18,
                letterSpacing: '-0.03em',
                marginBottom: '1.5rem',
                overflow: 'visible',
                textShadow: '0 2px 24px rgba(0,0,0,0.70), 0 0 48px rgba(0,0,0,0.35)',
              }}
            >
              Every{' '}
              <span
                className="gradient-text-rain"
                style={{
                  display: 'inline-block',
                  lineHeight: 'inherit',
                  /* extra padding prevents -webkit-background-clip from cutting
                     the right edge of italic/bold glyphs */
                  paddingRight: '0.08em',
                  paddingBottom: '0.06em',
                }}
              >
                Drop
              </span>
              <br />Counts.
            </motion.h1>

            {/* Subheading */}
            <motion.p
              variants={stagger.item}
              style={{
                fontSize: 'clamp(1rem,2.5vw,1.2rem)',
                color: 'rgba(220,240,230,0.88)',
                marginBottom: '2.75rem',
                lineHeight: 1.8,
                maxWidth: 560,
                textShadow: '0 1px 8px rgba(0,0,0,0.4)',
              }}
            >
              India loses <strong style={{ color: '#7de8b8' }}>billions of litres</strong> of rainwater every monsoon.
              Calculate your rooftop's harvesting potential, find local providers,
              and join thousands saving water — and money.
            </motion.p>

            {/* CTAs */}
            <motion.div
              variants={stagger.item}
              style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}
            >
              <Link to="/calculator" className="btn-rain-primary">
                🧮 Calculate My Potential
              </Link>
              <Link to="/tutorials" className="btn-rain-glass">
                📚 Learn More
              </Link>
            </motion.div>

            {/* Micro-stats */}
            <motion.div
              variants={stagger.item}
              style={{
                display: 'flex',
                gap: '2.5rem',
                marginTop: '4rem',
                flexWrap: 'wrap',
              }}
            >
              {[
                { val: '₹6/kL', label: 'Water Tariff' },
                { val: 'Free', label: 'No Signup Needed' },
                { val: 'SDG 6', label: 'UN Aligned' },
              ].map(({ val, label }) => (
                <div key={label}>
                  <div style={{
                    fontSize: '1.5rem',
                    fontWeight: 900,
                    color: '#fff',
                    letterSpacing: '-0.035em',
                    textShadow: '0 0 20px rgba(94,234,212,0.4)',
                  }}>{val}</div>
                  <div style={{
                    fontSize: '0.75rem',
                    color: 'rgba(180,220,200,0.70)',
                    fontWeight: 600,
                    marginTop: '0.1rem',
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                  }}>{label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom fade into next section */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          height: 160, zIndex: 5,
          background: 'linear-gradient(to bottom,transparent,var(--bg))',
          pointerEvents: 'none',
        }} />

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute', bottom: 40, left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 10, color: 'rgba(255,255,255,0.5)',
            fontSize: '1.4rem', cursor: 'default',
          }}
        >
          ↓
        </motion.div>
      </section>

      {/* ══════════════════════════════════════════════════════
          STATS STRIP
      ══════════════════════════════════════════════════════ */}
      <section style={{ padding: '3rem 0', background: 'var(--bg)' }}>
        <div className="container">
          <div className="grid grid-3">
            {[
              { icon: '📉', label: '52% of wells declining', sub: 'India groundwater crisis', color: 'var(--rain-danger)' },
              { icon: '💰', label: '₹385,000+', sub: 'Estimated savings by users', color: 'var(--rain-success)' },
              { icon: '🏙️', label: '42+ Cities', sub: 'Communities reached', color: 'var(--rain-teal)' },
            ].map(({ icon, label, sub, color }, i) => (
              <motion.div
                key={sub}
                className="glass-card"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}
              >
                <div style={{
                  width: 54, height: 54, borderRadius: 16, flexShrink: 0,
                  background: `${color}18`,
                  border: `1px solid ${color}28`,
                  display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: '1.5rem',
                }}>{icon}</div>
                <div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color, letterSpacing: '-0.03em' }}>{label}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', fontWeight: 500, marginTop: '0.2rem' }}>{sub}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════════════════════════ */}
      <section className="section" style={{ background: 'var(--bg2)' }}>
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={{ textAlign: 'center', marginBottom: '3.5rem' }}
          >
            <span className="section-eyebrow">How it works</span>
            <h2 className="section-title">From data to action in 4 steps</h2>
          </motion.div>

          <div className="grid grid-4">
            {HOW_STEPS.map(({ step, icon, title, desc }, i) => (
              <motion.div
                key={step}
                className="glass-card"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                style={{ textAlign: 'center', position: 'relative', padding: '2.25rem 1.5rem' }}
              >
                <div style={{
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  width: 30, height: 30, borderRadius: 9,
                  background: 'linear-gradient(145deg,var(--rain-teal),var(--rain-blue))',
                  color: '#fff', fontSize: '0.72rem', fontWeight: 800, marginBottom: '1.25rem',
                }}>{step}</div>
                <div style={{ fontSize: '2.2rem', marginBottom: '1rem' }}>{icon}</div>
                <h3 style={{ fontSize: '1.05rem', marginBottom: '0.5rem', color: 'var(--text)' }}>{title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', lineHeight: 1.7 }}>{desc}</p>
                {i < 3 && (
                  <div style={{
                    position: 'absolute', right: -10, top: '50%',
                    width: 20, height: 2,
                    background: 'var(--border-mid)',
                    transform: 'translateY(-50%)',
                  }} className="hide-mobile" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          SDG 6 SECTION — dark glassmorphism card
      ══════════════════════════════════════════════════════ */}
      <section className="section">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65 }}
            className="sdg-banner"
          >
            <div>
              <span className="section-eyebrow" style={{
                background: 'rgba(94,234,212,0.1)',
                color: 'var(--rain-teal)',
                borderColor: 'rgba(94,234,212,0.25)',
              }}>
                🎯 UN Sustainable Development Goal 6
              </span>
              <h2 style={{
                color: '#fff', fontSize: 'clamp(1.6rem,3vw,2.1rem)',
                marginBottom: '1.25rem', letterSpacing: '-0.03em', marginTop: '0.75rem',
              }}>
                Clean Water &amp;<br />Sanitation for All
              </h2>
              <p style={{ color: 'rgba(200,230,215,0.72)', lineHeight: 1.85, fontSize: '0.95rem' }}>
                By 2030, the UN aims to ensure availability and sustainable management of
                water for all. Rainwater harvesting is a key decentralised solution —
                reducing dependency on municipal supply and recharging groundwater.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              {SDG_STATS.map(({ n, l }) => (
                <div key={l} className="sdg-stat-chip">
                  <div className="sdg-stat-num">{n}</div>
                  <div className="sdg-stat-label">{l}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          FINAL CTA
      ══════════════════════════════════════════════════════ */}
      <section className="section" style={{ background: 'var(--bg2)' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
          >
            <span className="section-eyebrow">Get started free</span>
            <h2 style={{
              fontSize: 'clamp(1.75rem,4vw,2.75rem)',
              marginBottom: '1rem',
              letterSpacing: '-0.03em',
              marginTop: '0.5rem',
            }}>
              Start saving water{' '}
              <span className="gradient-text-rain">today</span>
            </h2>
            <p style={{
              color: 'var(--text-muted)',
              fontSize: '1.05rem',
              maxWidth: 460,
              margin: '0 auto 2.75rem',
              lineHeight: 1.8,
            }}>
              No account needed to calculate. Create a free account to save your results and join the leaderboard.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button onClick={() => calculatorRef.current?.scrollIntoView({ behavior: 'smooth' })} 
                className="btn btn-primary btn-lg"
                style={{ border: 'none', cursor: 'pointer', background: 'linear-gradient(145deg,var(--forest-500),var(--forest-700))' }}>
                🧮 Try the Calculator
              </button>
              <Link to="/register" className="btn btn-secondary btn-lg">Create Free Account</Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          CALCULATOR SECTION
      ══════════════════════════════════════════════════════ */}
      <div data-calc-section>
        <CalculatorWidget ref={calculatorRef} />
      </div>
    </div>
  );
}
