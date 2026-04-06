import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { useNavigate } from 'react-router-dom'
import API from '../api'

const STATUS_OPTIONS = ['Pending', 'In Progress', 'Completed']

export default function EmployeeDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')
  const [updating, setUpdating] = useState(null)

  useEffect(() => { fetchTasks() }, [])

  const fetchTasks = async () => {
    setLoading(true)
    try {
      const { data } = await API.get('/employee/tasks')
      setTasks(data)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const updateStatus = async (taskId, status) => {
    setUpdating(taskId)
    try {
      await API.put(`/employee/tasks/${taskId}`, { status })
      setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status } : t))
      setMsg('✅ Status updated!')
      setTimeout(() => setMsg(''), 2500)
    } catch (err) {
      setMsg('❌ Failed to update status')
      setTimeout(() => setMsg(''), 2500)
    } finally { setUpdating(null) }
  }

  const handleLogout = () => { logout(); navigate('/login') }

  const counts = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === 'Pending').length,
    inProgress: tasks.filter(t => t.status === 'In Progress').length,
    completed: tasks.filter(t => t.status === 'Completed').length,
  }

  return (
    <div style={styles.page}>
      {/* Sidebar */}
      <div style={styles.sidebar}>
        <div style={styles.sidebarHeader}>
          <div style={styles.sidebarLogo}></div>
          <div style={styles.sidebarTitle}>Task Manager</div>
          <div style={styles.sidebarRole}>Employee Portal</div>
        </div>
        <div style={styles.sidebarFooter}>
          <div style={styles.userInfo}>
            <div style={styles.avatar}>{user?.name?.[0]?.toUpperCase()}</div>
            <div>
              <div style={styles.userName}>{user?.name}</div>
              <div style={styles.userRole}>Employee</div>
            </div>
          </div>
          <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
        </div>
      </div>

      {/* Main */}
      <div style={styles.main}>
        {msg && <div style={styles.toast}>{msg}</div>}

        <h2 style={styles.pageTitle}>My Tasks</h2>

        {/* Stats */}
        <div style={styles.statsRow}>
          {[
            { label: 'Total', value: counts.total, color: '#6c63ff' },
            { label: 'Pending', value: counts.pending, color: '#94a3b8' },
            { label: 'In Progress', value: counts.inProgress, color: '#fbbf24' },
            { label: 'Completed', value: counts.completed, color: '#4ade80' },
          ].map(stat => (
            <div key={stat.label} style={styles.statCard}>
              <div style={{ ...styles.statValue, color: stat.color }}>{stat.value}</div>
              <div style={styles.statLabel}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Tasks */}
        {loading ? (
          <div style={styles.empty}>Loading tasks...</div>
        ) : tasks.length === 0 ? (
          <div style={styles.empty}>No tasks assigned to you yet. Check back later!</div>
        ) : (
          <div style={styles.taskGrid}>
            {tasks.map(task => (
              <div key={task._id} style={styles.taskCard}>
                <div style={styles.taskHeader}>
                  <span style={styles.taskTitle}>{task.title}</span>
                  <span style={{ ...styles.statusBadge, ...getStatusStyle(task.status) }}>
                    {task.status}
                  </span>
                </div>

                {/* Show description always if it exists */}
                {task.description && task.description.trim() !== '' && (
                  <div style={styles.descBox}>
                    <span style={styles.descLabel}>📝 Description:</span>
                    <p style={styles.taskDesc}>{task.description}</p>
                  </div>
                )}

                {/* Always-visible status buttons */}
                <div style={styles.statusSection}>
                  <div style={styles.statusLabelText}>Update Status:</div>
                  <div style={styles.statusBtns}>
                    {STATUS_OPTIONS.map(opt => {
                      const isActive = task.status === opt
                      return (
                        <button
                          key={opt}
                          style={{
                            ...styles.statusBtn,
                            ...(isActive ? getStatusActiveStyle(opt) : {}),
                            cursor: isActive ? 'default' : 'pointer',
                            opacity: updating === task._id ? 0.6 : 1,
                          }}
                          onClick={() => !isActive && updateStatus(task._id, opt)}
                          disabled={updating === task._id || isActive}
                        >
                          {getStatusIcon(opt)} {opt}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

const getStatusIcon = (status) => {
  if (status === 'Completed') return '✅'
  if (status === 'In Progress') return '🔄'
  return '⏳'
}

const getStatusStyle = (status) => {
  if (status === 'Completed') return { background: 'rgba(34,197,94,0.15)', color: '#4ade80', border: '1px solid rgba(34,197,94,0.3)' }
  if (status === 'In Progress') return { background: 'rgba(251,191,36,0.15)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.3)' }
  return { background: 'rgba(148,163,184,0.15)', color: '#94a3b8', border: '1px solid rgba(148,163,184,0.3)' }
}

const getStatusActiveStyle = (status) => {
  if (status === 'Completed') return { background: 'rgba(34,197,94,0.25)', color: '#4ade80', border: '2px solid #4ade80', fontWeight: '700' }
  if (status === 'In Progress') return { background: 'rgba(251,191,36,0.25)', color: '#fbbf24', border: '2px solid #fbbf24', fontWeight: '700' }
  return { background: 'rgba(148,163,184,0.25)', color: '#94a3b8', border: '2px solid #94a3b8', fontWeight: '700' }
}

const styles = {
  page: { display: 'flex', minHeight: '100vh', background: '#0f1117', fontFamily: "'Segoe UI', sans-serif" },
  sidebar: { width: '240px', background: 'rgba(255,255,255,0.03)', borderRight: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', padding: '24px 0', justifyContent: 'space-between' },
  sidebarHeader: { padding: '0 20px 24px' },
  sidebarLogo: { fontSize: '28px', marginBottom: '4px' },
  sidebarTitle: { color: '#fff', fontWeight: '700', fontSize: '18px' },
  sidebarRole: { color: 'rgba(255,255,255,0.4)', fontSize: '12px', marginTop: '2px' },
  sidebarFooter: { padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,0.06)' },
  userInfo: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' },
  avatar: { width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg,#6c63ff,#a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: '700', fontSize: '15px' },
  userName: { color: '#fff', fontSize: '13px', fontWeight: '600' },
  userRole: { color: 'rgba(255,255,255,0.4)', fontSize: '11px' },
  logoutBtn: { width: '100%', padding: '9px', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px', color: '#ef4444', cursor: 'pointer', fontSize: '13px', fontWeight: '600' },
  main: { flex: 1, padding: '32px', overflowY: 'auto' },
  toast: { background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)', color: '#4ade80', borderRadius: '10px', padding: '12px 20px', marginBottom: '24px', fontSize: '14px' },
  pageTitle: { color: '#fff', fontSize: '24px', fontWeight: '700', marginBottom: '24px', marginTop: 0 },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '28px' },
  statCard: { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '20px', textAlign: 'center' },
  statValue: { fontSize: '32px', fontWeight: '800', marginBottom: '4px' },
  statLabel: { color: 'rgba(255,255,255,0.4)', fontSize: '13px' },
  taskGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' },
  taskCard: { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '20px' },
  taskHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px', gap: '10px' },
  taskTitle: { color: '#fff', fontWeight: '600', fontSize: '15px' },
  statusBadge: { padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '700', whiteSpace: 'nowrap' },
  descBox: { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '8px', padding: '10px 12px', marginBottom: '14px' },
  descLabel: { color: 'rgba(255,255,255,0.35)', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' },
  taskDesc: { color: 'rgba(255,255,255,0.65)', fontSize: '13px', margin: '4px 0 0', lineHeight: '1.5' },
  statusSection: { marginTop: '14px', paddingTop: '14px', borderTop: '1px solid rgba(255,255,255,0.06)' },
  statusLabelText: { color: 'rgba(255,255,255,0.4)', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' },
  statusBtns: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  statusBtn: {
    padding: '7px 12px',
    borderRadius: '8px',
    border: '1px solid rgba(255,255,255,0.15)',
    background: 'rgba(255,255,255,0.05)',
    color: 'rgba(255,255,255,0.5)',
    fontSize: '12px',
    fontWeight: '500',
    transition: 'all 0.15s',
  },
  empty: { color: 'rgba(255,255,255,0.3)', fontSize: '15px', textAlign: 'center', padding: '60px 40px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' },
}
