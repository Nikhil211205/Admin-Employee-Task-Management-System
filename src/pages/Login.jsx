import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import API from '../api'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [role, setRole] = useState('admin')
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await API.post('/auth/login', { ...form, expectedRole: role })
      if (data.role !== role) {
        setError(`This account is not an ${role}. Please select the correct role.`)
        setLoading(false)
        return
      }
      login(data.token, data.role, data.name)
      navigate(data.role === 'admin' ? '/admin' : '/employee')
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.logo}></div>
          <h1 style={styles.title}>Task Manager</h1>
          <p style={styles.subtitle}>Sign in to your portal</p>
        </div>

        {/* Role Selector */}
        <div style={styles.roleSelector}>
          <button
            style={{ ...styles.roleBtn, ...(role === 'admin' ? styles.roleBtnActive : {}) }}
            onClick={() => { setRole('admin'); setError('') }}
            type="button"
          >
            🛡️ Admin
          </button>
          <button
            style={{ ...styles.roleBtn, ...(role === 'employee' ? styles.roleBtnActive : {}) }}
            onClick={() => { setRole('employee'); setError('') }}
            type="button"
          >
            👤 Employee
          </button>
        </div>

        {/* Role Badge */}
        <div style={styles.roleBadge}>
          Signing in as <strong>{role === 'admin' ? 'Administrator' : 'Employee'}</strong>
        </div>

        {error && <div style={styles.errorMsg}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Email</label>
            <input
              style={styles.input}
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>Password</label>
            <input
              style={styles.input}
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>
          <button style={{ ...styles.submitBtn, opacity: loading ? 0.7 : 1 }} type="submit" disabled={loading}>
            {loading ? 'Signing in...' : `Sign In as ${role === 'admin' ? 'Admin' : 'Employee'} →`}
          </button>
        </form>

        {role === 'employee' && (
          <div style={styles.registerLink}>
            Don't have an account?{' '}
            <Link to="/register" style={styles.link}>Register here</Link>
          </div>
        )}

        {role === 'admin' && (
          <div style={styles.hint}>
            <div style={styles.hintTitle}>Default Admin Credentials</div>
            <div style={styles.hintCreds}>admin@admin.com / admin123</div>
          </div>
        )}
      </div>
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'Segoe UI', sans-serif",
    padding: '20px',
  },
  card: {
    background: 'rgba(255,255,255,0.05)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '20px',
    padding: '40px',
    width: '100%',
    maxWidth: '420px',
    boxShadow: '0 25px 50px rgba(0,0,0,0.4)',
  },
  header: {
    textAlign: 'center',
    marginBottom: '28px',
  },
  logo: {
    fontSize: '36px',
    marginBottom: '8px',
  },
  title: {
    color: '#fff',
    fontSize: '28px',
    fontWeight: '700',
    margin: '0 0 6px',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: '14px',
    margin: 0,
  },
  roleSelector: {
    display: 'flex',
    gap: '10px',
    marginBottom: '16px',
  },
  roleBtn: {
    flex: 1,
    padding: '12px',
    border: '2px solid rgba(255,255,255,0.15)',
    borderRadius: '12px',
    background: 'transparent',
    color: 'rgba(255,255,255,0.5)',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  roleBtnActive: {
    border: '2px solid #6c63ff',
    background: 'rgba(108,99,255,0.2)',
    color: '#fff',
  },
  roleBadge: {
    textAlign: 'center',
    fontSize: '13px',
    color: 'rgba(255,255,255,0.4)',
    marginBottom: '20px',
  },
  errorMsg: {
    background: 'rgba(255,80,80,0.15)',
    border: '1px solid rgba(255,80,80,0.3)',
    color: '#ff6b6b',
    borderRadius: '10px',
    padding: '12px',
    fontSize: '14px',
    marginBottom: '16px',
    textAlign: 'center',
  },
  formGroup: {
    marginBottom: '16px',
  },
  label: {
    display: 'block',
    color: 'rgba(255,255,255,0.6)',
    fontSize: '12px',
    fontWeight: '600',
    letterSpacing: '0.8px',
    textTransform: 'uppercase',
    marginBottom: '8px',
  },
  input: {
    width: '100%',
    padding: '12px 14px',
    background: 'rgba(255,255,255,0.07)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '10px',
    color: '#fff',
    fontSize: '15px',
    outline: 'none',
    boxSizing: 'border-box',
  },
  submitBtn: {
    width: '100%',
    padding: '14px',
    background: 'linear-gradient(135deg, #6c63ff, #a855f7)',
    border: 'none',
    borderRadius: '12px',
    color: '#fff',
    fontSize: '16px',
    fontWeight: '700',
    cursor: 'pointer',
    marginTop: '8px',
    transition: 'opacity 0.2s',
  },
  registerLink: {
    textAlign: 'center',
    marginTop: '20px',
    color: 'rgba(255,255,255,0.5)',
    fontSize: '14px',
  },
  link: {
    color: '#6c63ff',
    textDecoration: 'none',
    fontWeight: '600',
  },
  hint: {
    marginTop: '20px',
    textAlign: 'center',
    padding: '12px',
    background: 'rgba(108,99,255,0.08)',
    border: '1px solid rgba(108,99,255,0.2)',
    borderRadius: '10px',
  },
  hintTitle: {
    fontSize: '11px',
    color: 'rgba(255,255,255,0.4)',
    marginBottom: '4px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  hintCreds: {
    fontSize: '13px',
    fontFamily: 'monospace',
    color: '#6c63ff',
  },
}
