import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../api/api';
import Modal from '../components/Modal';
import { Droplet, KeyRound, Mail, Lock, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Forgot Password modal state
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMessage, setForgotMessage] = useState('');
  const [forgotToken, setForgotToken] = useState('');

  // Reset Password modal state
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetTokenInput, setResetTokenInput] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetSuccess, setResetSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await authAPI.login({ email, password });
      if (res.data.success) {
        login(res.data.user, res.data.token);
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    setEmail('demo@farmer.com');
    setPassword('password123');
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setForgotMessage('');
    setForgotToken('');

    try {
      const res = await authAPI.forgotPassword({ email: forgotEmail });
      if (res.data.success) {
        setForgotMessage('Reset token generated! Copy token below to reset password.');
        setForgotToken(res.data.reset_token);
      }
    } catch (err) {
      setForgotMessage(err.response?.data?.message || 'Failed to generate reset token.');
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setResetSuccess('');

    try {
      const res = await authAPI.resetPassword({
        token: resetTokenInput,
        newPassword
      });
      if (res.data.success) {
        setResetSuccess('Password reset successfully! You can now log in.');
        setTimeout(() => {
          setResetModalOpen(false);
          setForgotModalOpen(false);
        }, 1500);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed.');
    }
  };

  return (
    <div style={{ maxWidth: '440px', margin: '4rem auto', width: '100%' }}>
      <div className="card" style={{ padding: '2.5rem 2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div className="brand-icon" style={{ margin: '0 auto 1rem', width: '56px', height: '56px' }}>
            <Droplet size={32} />
          </div>
          <h2 className="page-title" style={{ justifyContent: 'center' }}>Smart Irrigation</h2>
          <p className="page-subtitle">FAO-56 Water Management Platform</p>
        </div>

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                className="form-input"
                style={{ paddingLeft: '2.5rem' }}
                placeholder="farmer@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Mail size={18} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#6b7280' }} />
            </div>
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label">Password</label>
              <button
                type="button"
                onClick={() => setForgotModalOpen(true)}
                style={{ background: 'none', border: 'none', color: '#10b981', fontSize: '0.8rem', cursor: 'pointer' }}
              >
                Forgot?
              </button>
            </div>
            <div style={{ position: 'relative' }}>
              <input
                type="password"
                className="form-input"
                style={{ paddingLeft: '2.5rem' }}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Lock size={18} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#6b7280' }} />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={loading}>
            {loading ? 'Logging in...' : 'Sign In'}
          </button>
        </form>

        <div style={{ margin: '1.5rem 0', textAlign: 'center', position: 'relative' }}>
          <hr style={{ borderColor: 'rgba(255,255,255,0.08)' }} />
          <span style={{ position: 'absolute', top: '-10px', left: '50%', transform: 'translateX(-50%)', background: '#132235', padding: '0 0.5rem', fontSize: '0.75rem', color: '#6b7280' }}>
            DEMO ACCOUNT
          </span>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          style={{ width: '100%' }}
          onClick={handleDemoLogin}
        >
          Fill Demo Credentials (demo@farmer.com)
        </button>

        <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: '#9ca3af' }}>
          Don't have an account? <Link to="/register" style={{ color: '#10b981', fontWeight: 600 }}>Register now</Link>
        </p>
      </div>

      {/* Forgot Password Modal */}
      <Modal isOpen={forgotModalOpen} onClose={() => setForgotModalOpen(false)} title="Forgot Password">
        {forgotMessage && (
          <div className="alert alert-success">
            <CheckCircle2 size={18} />
            <span>{forgotMessage}</span>
          </div>
        )}

        <form onSubmit={handleForgotSubmit}>
          <div className="form-group">
            <label className="form-label">Enter Account Email</label>
            <input
              type="email"
              className="form-input"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              placeholder="demo@farmer.com"
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Generate Reset Token
          </button>
        </form>

        {forgotToken && (
          <div style={{ marginTop: '1.25rem', padding: '1rem', background: '#0b131e', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <p style={{ fontSize: '0.8rem', color: '#9ca3af', marginBottom: '0.5rem' }}>Generated Reset Token:</p>
            <code style={{ color: '#10b981', wordBreak: 'break-all', fontWeight: 'bold' }}>{forgotToken}</code>
            <button
              className="btn btn-secondary btn-sm"
              style={{ width: '100%', marginTop: '0.75rem' }}
              onClick={() => {
                setResetTokenInput(forgotToken);
                setResetModalOpen(true);
              }}
            >
              Proceed to Reset Password
            </button>
          </div>
        )}
      </Modal>

      {/* Reset Password Modal */}
      <Modal isOpen={resetModalOpen} onClose={() => setResetModalOpen(false)} title="Reset Password">
        {resetSuccess && (
          <div className="alert alert-success">
            <CheckCircle2 size={18} />
            <span>{resetSuccess}</span>
          </div>
        )}
        <form onSubmit={handleResetSubmit}>
          <div className="form-group">
            <label className="form-label">Reset Token</label>
            <input
              type="text"
              className="form-input"
              value={resetTokenInput}
              onChange={(e) => setResetTokenInput(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input
              type="password"
              className="form-input"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Update Password
          </button>
        </form>
      </Modal>
    </div>
  );
}
