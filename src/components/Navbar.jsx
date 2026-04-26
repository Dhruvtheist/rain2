import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { path: '/',            label: 'Home' },
  { path: '/calculator',  label: 'Calculator' },
  { path: '/tutorials',   label: 'Learn' },
  { path: '/providers',   label: 'Providers' },
  { path: '/leaderboard', label: 'Leaderboard' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const [open, setOpen]       = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Detect if we are on the home page (hero = dark background)
  const isHome = location.pathname === '/';

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', fn, { passive: true });
    fn();
    return () => window.removeEventListener('scroll', fn);
  }, []);

  useEffect(() => { setOpen(false); }, [location.pathname]);

  const handleLogout = () => { logout(); navigate('/'); };

  /* ── colour logic ──────────────────────────────────────────── */
  // On home + not scrolled: fully transparent glass over dark bg
  // Elsewhere / scrolled: white-tinted glass
  const navBg = scrolled
    ? 'rgba(8,24,16,0.88)'
    : isHome
      ? 'rgba(8,24,16,0.45)'
      : 'rgba(244,247,245,0.88)';

  const navBorderColor = scrolled
    ? 'rgba(94,234,212,0.15)'
    : isHome
      ? 'rgba(94,234,212,0.08)'
      : 'rgba(46,90,64,0.14)';

  const linkColor = (scrolled || isHome)
    ? 'rgba(210,240,225,0.72)'
    : 'var(--text-muted)';

  const activeLinkColor = (scrolled || isHome) ? '#fff' : 'var(--forest-700)';
  const logoTextColor = (scrolled || isHome) ? '#fff' : 'var(--text)';

  return (
    <>
      <motion.nav
        id="main-navbar"
        initial={{ y: -12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 500,
          background: navBg,
          backdropFilter: 'blur(28px) saturate(160%)',
          WebkitBackdropFilter: 'blur(28px) saturate(160%)',
          borderBottom: `1px solid ${navBorderColor}`,
          boxShadow: scrolled ? '0 4px 24px rgba(5,18,12,0.35)' : 'none',
          transition: 'background 0.4s ease, box-shadow 0.4s ease, border-color 0.4s ease',
        }}
      >
        <div style={{
          maxWidth: 1240, margin: '0 auto', padding: '0 1.5rem',
          height: 66,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1.5rem',
        }}>

          {/* ── Logo ─────────────────────────────────────────── */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexShrink: 0, textDecoration: 'none' }}>
            <div style={{
              width: 36, height: 36, borderRadius: 11,
              background: 'linear-gradient(145deg,#22c5a0,#0d7a58)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.1rem',
              boxShadow: '0 3px 12px rgba(34,197,100,0.40)',
              flexShrink: 0,
            }}>💧</div>
            <span style={{ fontWeight: 800, fontSize: '1.08rem', letterSpacing: '-0.03em', color: logoTextColor, transition: 'color 0.3s' }}>
              Rain<span style={{ color: '#5eead4' }}>Harvest</span>
            </span>
          </Link>

          {/* ── Desktop Nav Links ─────────────────────────────── */}
          <div className="nav-desktop-links" style={{ display: 'flex', alignItems: 'center', gap: '0.15rem', flex: 1, justifyContent: 'center' }}>
            {NAV_LINKS.map(({ path, label }) => {
              const active = location.pathname === path;
              
              // Handle Calculator link specially
              if (path === '/calculator') {
                return (
                  <button
                    key={path}
                    onClick={() => {
                      if (isHome) {
                        const calcSection = document.querySelector('[data-calc-section]');
                        if (calcSection) {
                          calcSection.scrollIntoView({ behavior: 'smooth' });
                        }
                      } else {
                        navigate(path);
                      }
                    }}
                    style={{
                      padding: '0.45rem 0.95rem',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '0.875rem',
                      fontWeight: active ? 700 : 500,
                      color: active ? activeLinkColor : linkColor,
                      background: active
                        ? (scrolled || isHome) ? 'rgba(94,234,212,0.14)' : 'rgba(58,125,88,0.10)'
                        : 'transparent',
                      border: `1px solid ${active
                        ? (scrolled || isHome) ? 'rgba(94,234,212,0.25)' : 'rgba(58,125,88,0.18)'
                        : 'transparent'
                      }`,
                      transition: 'all 160ms ease',
                      cursor: 'pointer',
                      textDecoration: 'none',
                      fontFamily: 'var(--font-sans)',
                    }}
                    onMouseEnter={e => {
                      if (!active) {
                        e.currentTarget.style.color = activeLinkColor;
                        e.currentTarget.style.background = (scrolled || isHome)
                          ? 'rgba(94,234,212,0.08)' : 'rgba(58,125,88,0.06)';
                      }
                    }}
                    onMouseLeave={e => {
                      if (!active) {
                        e.currentTarget.style.color = linkColor;
                        e.currentTarget.style.background = 'transparent';
                      }
                    }}
                  >
                    {label}
                  </button>
                );
              }
              
              return (
                <Link
                  key={path}
                  to={path}
                  style={{
                    padding: '0.45rem 0.95rem',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '0.875rem',
                    fontWeight: active ? 700 : 500,
                    color: active ? activeLinkColor : linkColor,
                    background: active
                      ? (scrolled || isHome) ? 'rgba(94,234,212,0.14)' : 'rgba(58,125,88,0.10)'
                      : 'transparent',
                    border: `1px solid ${active
                      ? (scrolled || isHome) ? 'rgba(94,234,212,0.25)' : 'rgba(58,125,88,0.18)'
                      : 'transparent'
                    }`,
                    transition: 'all 160ms ease',
                    textDecoration: 'none',
                  }}
                  onMouseEnter={e => {
                    if (!active) {
                      e.currentTarget.style.color = activeLinkColor;
                      e.currentTarget.style.background = (scrolled || isHome)
                        ? 'rgba(94,234,212,0.08)' : 'rgba(58,125,88,0.06)';
                    }
                  }}
                  onMouseLeave={e => {
                    if (!active) {
                      e.currentTarget.style.color = linkColor;
                      e.currentTarget.style.background = 'transparent';
                    }
                  }}
                >
                  {label}
                </Link>
              );
            })}
          </div>

          {/* ── Auth area ─────────────────────────────────────── */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                    padding: '0.3rem 0.8rem 0.3rem 0.35rem',
                    borderRadius: 'var(--radius-full)',
                    background: 'rgba(94,234,212,0.12)',
                    border: '1px solid rgba(94,234,212,0.22)',
                    transition: 'background 150ms ease',
                    textDecoration: 'none',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(94,234,212,0.22)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(94,234,212,0.12)'}
                >
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%',
                    background: 'linear-gradient(145deg,#22c5a0,#0d7a58)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 800, color: '#fff', fontSize: '0.75rem',
                  }}>{user.name?.[0]?.toUpperCase() || 'U'}</div>
                  <span className="hide-mobile" style={{ fontSize: '0.85rem', fontWeight: 600, color: '#5eead4' }}>
                    {user.name?.split(' ')[0]}
                  </span>
                </Link>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={handleLogout}
                  style={{ color: linkColor, fontSize: '0.82rem' }}
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn btn-ghost btn-sm hide-mobile"
                  style={{ color: linkColor }}
                >
                  Sign in
                </Link>
                <Link to="/register" className="btn-rain-primary" style={{ padding: '0.45rem 1.1rem', fontSize: '0.85rem' }}>
                  Get Started
                </Link>
              </>
            )}

            {/* Hamburger */}
            <button
              onClick={() => setOpen(o => !o)}
              id="hamburger-btn"
              style={{
                display: 'none', background: 'none', border: 'none',
                color: (scrolled || isHome) ? '#fff' : 'var(--text)',
                fontSize: '1.25rem', cursor: 'pointer',
                padding: '0.4rem', borderRadius: 8,
              }}
              className="hamburger"
            >
              {open ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {/* ── Mobile menu ──────────────────────────────────────── */}
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              style={{
                overflow: 'hidden',
                borderTop: '1px solid rgba(94,234,212,0.12)',
                background: 'rgba(8,24,16,0.96)',
                backdropFilter: 'blur(20px)',
              }}
            >
              <div style={{ padding: '1rem 1.5rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                {NAV_LINKS.map(({ path, label }) => (
                  <Link
                    key={path}
                    to={path}
                    style={{
                      padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)',
                      fontWeight: 600, fontSize: '0.95rem',
                      color: location.pathname === path ? '#5eead4' : 'rgba(210,240,225,0.82)',
                      textDecoration: 'none',
                      background: location.pathname === path ? 'rgba(94,234,212,0.1)' : 'transparent',
                    }}
                  >
                    {label}
                  </Link>
                ))}
                <div style={{ height: 1, background: 'rgba(94,234,212,0.12)', margin: '0.5rem 0' }} />
                {user ? (
                  <button
                    onClick={handleLogout}
                    className="btn btn-ghost"
                    style={{ justifyContent: 'flex-start', padding: '0.75rem 1rem', color: 'rgba(210,240,225,0.72)' }}
                  >
                    Sign out
                  </button>
                ) : (
                  <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.25rem' }}>
                    <Link to="/login"    className="btn btn-secondary btn-sm" style={{ flex: 1, justifyContent: 'center' }}>Sign in</Link>
                    <Link to="/register" className="btn btn-primary btn-sm"   style={{ flex: 1, justifyContent: 'center' }}>Register</Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      <style>{`
        @media (max-width: 768px) {
          .nav-desktop-links { display: none !important; }
          .hamburger { display: block !important; }
        }
      `}</style>
    </>
  );
}
