import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import BASE_URL from '../utils/api';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await axios.post(`${BASE_URL}/api/auth/login`, form);
      login(data.token, data.user);
      toast.success(`Welcome back, ${data.user.name}! 👋`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '90vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '2rem',
      background: 'radial-gradient(ellipse 80% 60% at 50% 30%, rgba(58,125,88,0.07) 0%, transparent 60%)',
    }}>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        style={{ width: '100%', maxWidth: 440 }}
      >
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: 56, height: 56, borderRadius: 18, margin: '0 auto 1.25rem',
            background: 'linear-gradient(145deg,var(--forest-500),var(--forest-800))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.5rem', boxShadow: '0 4px 20px rgba(58,125,88,0.35)',
          }}>💧</div>
          <h1 style={{ fontSize: '1.75rem', letterSpacing: '-0.03em', marginBottom: '0.4rem' }}>Welcome back</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.925rem' }}>Sign in to continue saving water</p>
        </div>

        <div className="card" style={{ padding: '2.25rem', boxShadow: 'var(--shadow-lg)' }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">Email address</label>
              <input id="login-email" type="email" className="form-input"
                placeholder="your@email.com"
                value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                required />
            </div>
            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label" htmlFor="login-password">Password</label>
              <input id="login-password" type="password" className="form-input"
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                required />
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}
              style={{ width: '100%', justifyContent: 'center', padding: '0.8rem', fontSize: '0.95rem' }}>
              {loading ? (
                <><span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTop: '2px solid #fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} /> Signing in...</>
              ) : '→ Sign In'}
            </button>
          </form>

          <div style={{ height: 1, background: 'var(--border)', margin: '1.5rem 0' }} />

          <Link to="/register" className="btn btn-secondary"
            style={{ width: '100%', justifyContent: 'center', padding: '0.8rem' }}>
            Create Free Account
          </Link>

          <div style={{
            marginTop: '1.25rem', background: 'var(--bg2)', borderRadius: 10,
            padding: '0.875rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)',
            border: '1px solid var(--border)',
          }}>
            💡 <strong style={{ color: 'var(--text)' }}>Demo admin:</strong> admin@rainharvest.in / Admin@123
          </div>
        </div>
      </motion.div>
    </div>
  );
}
