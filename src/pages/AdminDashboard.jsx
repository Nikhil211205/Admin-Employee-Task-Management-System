import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { useNavigate } from 'react-router-dom'
import API from '../api'

export default function AdminDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState('employees')
  const [employees, setEmployees] = useState([])
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(false)
  const [taskForm, setTaskForm] = useState({ title: '', description: '', assignedTo: '' })
  const [msg, setMsg] = useState('')

  useEffect(() => {
    fetchEmployees()
    fetchTasks()
  }, [])

  const fetchEmployees = async () => {
    try {
      const { data } = await API.get('/admin/employees')
      setEmployees(data)
    } catch (err) { console.error(err) }
  }

  const fetchTasks = async () => {
    try {
      const { data } = await API.get('/admin/tasks')
      setTasks(data)
    } catch (err) { console.error(err) }
  }

  const approveEmployee = async (id) => {
    try {
      await API.put(`/admin/approve/${id}`)
      fetchEmployees()
      setMsg('Employee approved!')
      setTimeout(() => setMsg(''), 3000)
    } catch (err) { console.error(err) }
  }

  const assignTask = async (e) => {
    e.preventDefault()
    if (!taskForm.assignedTo) { setMsg('Please select an employee'); return }
    setLoading(true)
    try {
      await API.post('/admin/tasks', taskForm)
      setTaskForm({ title: '', description: '', assignedTo: '' })
      fetchTasks()
      setMsg('Task assigned successfully!')
      setTimeout(() => setMsg(''), 3000)
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to assign task')
    } finally { setLoading(false) }
  }

  const approvedEmployees = employees.filter(e => e.isApproved)
  const pendingEmployees = employees.filter(e => !e.isApproved)

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div style={styles.page}>
      {/* Sidebar */}
      <div style={styles.sidebar}>
        <div style={styles.sidebarHeader}>
          <div style={styles.sidebarLogo}></div>
          <div style={styles.sidebarTitle}>Task Manager</div>
          <div style={styles.sidebarRole}>Admin Portal</div>
        </div>
        <nav style={styles.nav}>
          {[
            { key: 'employees', icon: '👥', label: 'Employees' },
            { key: 'assign', icon: '📋', label: 'Assign Task' },
            { key: 'tasks', icon: '✅', label: 'All Tasks' },
          ].map(item => (
            <button
              key={item.key}
              style={{ ...styles.navBtn, ...(tab === item.key ? styles.navBtnActive : {}) }}
              onClick={() => setTab(item.key)}
            >
              <span style={styles.navIcon}>{item.icon}</span>
              {item.label}
              {item.key === 'employees' && pendingEmployees.length > 0 && (
                <span style={styles.badge}>{pendingEmployees.length}</span>
              )}
            </button>
          ))}
        </nav>
        <div style={styles.sidebarFooter}>
          <div style={styles.userInfo}>
            <div style={styles.avatar}>{user?.name?.[0]?.toUpperCase()}</div>
            <div>
              <div style={styles.userName}>{user?.name}</div>
              <div style={styles.userRole}>Administrator</div>
            </div>
          </div>
          <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
        </div>
      </div>

      {/* Main Content */}
      <div style={styles.main}>
        {msg && <div style={styles.toast}>{msg}</div>}

        {/* Employees Tab */}
        {tab === 'employees' && (
          <div>
            <h2 style={styles.pageTitle}>Employee Management</h2>

            {pendingEmployees.length > 0 && (
              <div style={styles.section}>
                <h3 style={styles.sectionTitle}>⏳ Pending Approval ({pendingEmployees.length})</h3>
                <div style={styles.tableWrap}>
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th style={styles.th}>Name</th>
                        <th style={styles.th}>Email</th>
                        <th style={styles.th}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingEmployees.map(emp => (
                        <tr key={emp._id} style={styles.tr}>
                          <td style={styles.td}>{emp.name}</td>
                          <td style={styles.td}>{emp.email}</td>
                          <td style={styles.td}>
                            <button style={styles.approveBtn} onClick={() => approveEmployee(emp._id)}>
                              ✅ Approve
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>✅ Approved Employees ({approvedEmployees.length})</h3>
              {approvedEmployees.length === 0 ? (
                <div style={styles.empty}>No approved employees yet.</div>
              ) : (
                <div style={styles.tableWrap}>
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th style={styles.th}>Name</th>
                        <th style={styles.th}>Email</th>
                        <th style={styles.th}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {approvedEmployees.map(emp => (
                        <tr key={emp._id} style={styles.tr}>
                          <td style={styles.td}>{emp.name}</td>
                          <td style={styles.td}>{emp.email}</td>
                          <td style={styles.td}><span style={styles.approvedTag}>Active</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Assign Task Tab */}
        {tab === 'assign' && (
          <div>
            <h2 style={styles.pageTitle}>Assign Task</h2>
            <div style={styles.formCard}>
              <form onSubmit={assignTask}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Task Title</label>
                  <input
                    style={styles.input}
                    type="text"
                    placeholder="Enter task title"
                    value={taskForm.title}
                    onChange={e => setTaskForm({ ...taskForm, title: e.target.value })}
                    required
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Description</label>
                  <textarea
                    style={{ ...styles.input, minHeight: '100px', resize: 'vertical' }}
                    placeholder="Describe the task..."
                    value={taskForm.description}
                    onChange={e => setTaskForm({ ...taskForm, description: e.target.value })}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Assign To</label>
                  <select
                    style={styles.input}
                    value={taskForm.assignedTo}
                    onChange={e => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
                    required
                  >
                    <option value="">-- Select Employee --</option>
                    {approvedEmployees.map(emp => (
                      <option key={emp._id} value={emp._id}>{emp.name} ({emp.email})</option>
                    ))}
                  </select>
                </div>
                <button style={{ ...styles.submitBtn, opacity: loading ? 0.7 : 1 }} type="submit" disabled={loading}>
                  {loading ? 'Assigning...' : '📋 Assign Task'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* All Tasks Tab */}
        {tab === 'tasks' && (
          <div>
            <h2 style={styles.pageTitle}>All Tasks</h2>
            {tasks.length === 0 ? (
              <div style={styles.empty}>No tasks assigned yet.</div>
            ) : (
              <div style={styles.taskGrid}>
                {tasks.map(task => (
                  <div key={task._id} style={styles.taskCard}>
                    <div style={styles.taskHeader}>
                      <span style={styles.taskTitle}>{task.title}</span>
                      <span style={{ ...styles.statusTag, ...getStatusStyle(task.status) }}>{task.status}</span>
                    </div>
                    {task.description && <p style={styles.taskDesc}>{task.description}</p>}
                    <div style={styles.taskMeta}>
                      👤 {task.assignedTo?.name || 'Unknown'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

const getStatusStyle = (status) => {
  if (status === 'Completed') return { background: 'rgba(34,197,94,0.15)', color: '#4ade80', border: '1px solid rgba(34,197,94,0.3)' }
  if (status === 'In Progress') return { background: 'rgba(251,191,36,0.15)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.3)' }
  return { background: 'rgba(148,163,184,0.15)', color: '#94a3b8', border: '1px solid rgba(148,163,184,0.3)' }
}

const styles = {
  page: { display: 'flex', minHeight: '100vh', background: '#0f1117', fontFamily: "'Segoe UI', sans-serif" },
  sidebar: { width: '240px', background: 'rgba(255,255,255,0.03)', borderRight: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', padding: '24px 0' },
  sidebarHeader: { padding: '0 20px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)', marginBottom: '16px' },
  sidebarLogo: { fontSize: '28px', marginBottom: '4px' },
  sidebarTitle: { color: '#fff', fontWeight: '700', fontSize: '18px' },
  sidebarRole: { color: 'rgba(255,255,255,0.4)', fontSize: '12px', marginTop: '2px' },
  nav: { flex: 1, padding: '0 12px' },
  navBtn: { width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '11px 12px', border: 'none', background: 'transparent', color: 'rgba(255,255,255,0.5)', borderRadius: '10px', cursor: 'pointer', fontSize: '14px', fontWeight: '500', marginBottom: '4px', position: 'relative' },
  navBtnActive: { background: 'rgba(108,99,255,0.2)', color: '#fff' },
  navIcon: { fontSize: '16px' },
  badge: { marginLeft: 'auto', background: '#ef4444', color: '#fff', borderRadius: '10px', padding: '2px 7px', fontSize: '11px', fontWeight: '700' },
  sidebarFooter: { padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,0.06)', marginTop: '16px' },
  userInfo: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' },
  avatar: { width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg,#6c63ff,#a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: '700', fontSize: '15px' },
  userName: { color: '#fff', fontSize: '13px', fontWeight: '600' },
  userRole: { color: 'rgba(255,255,255,0.4)', fontSize: '11px' },
  logoutBtn: { width: '100%', padding: '9px', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px', color: '#ef4444', cursor: 'pointer', fontSize: '13px', fontWeight: '600' },
  main: { flex: 1, padding: '32px', overflowY: 'auto' },
  toast: { background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)', color: '#4ade80', borderRadius: '10px', padding: '12px 20px', marginBottom: '24px', fontSize: '14px' },
  pageTitle: { color: '#fff', fontSize: '24px', fontWeight: '700', marginBottom: '24px', marginTop: 0 },
  section: { marginBottom: '32px' },
  sectionTitle: { color: 'rgba(255,255,255,0.7)', fontSize: '15px', fontWeight: '600', marginBottom: '12px', marginTop: 0 },
  tableWrap: { overflowX: 'auto', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '12px 16px', textAlign: 'left', color: 'rgba(255,255,255,0.4)', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.08)' },
  tr: { borderBottom: '1px solid rgba(255,255,255,0.05)' },
  td: { padding: '13px 16px', color: 'rgba(255,255,255,0.8)', fontSize: '14px' },
  approveBtn: { padding: '6px 14px', background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '8px', color: '#4ade80', cursor: 'pointer', fontSize: '13px', fontWeight: '600' },
  approvedTag: { padding: '4px 10px', background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '20px', color: '#4ade80', fontSize: '12px', fontWeight: '600' },
  empty: { color: 'rgba(255,255,255,0.3)', fontSize: '15px', textAlign: 'center', padding: '40px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' },
  formCard: { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '28px', maxWidth: '560px' },
  formGroup: { marginBottom: '18px' },
  label: { display: 'block', color: 'rgba(255,255,255,0.6)', fontSize: '12px', fontWeight: '600', letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: '8px' },
  input: { width: '100%', padding: '12px 14px', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '10px', color: '#fff', fontSize: '15px', outline: 'none', boxSizing: 'border-box' },
  submitBtn: { padding: '13px 28px', background: 'linear-gradient(135deg,#6c63ff,#a855f7)', border: 'none', borderRadius: '10px', color: '#fff', fontSize: '15px', fontWeight: '700', cursor: 'pointer' },
  taskGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' },
  taskCard: { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '20px' },
  taskHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px', gap: '10px' },
  taskTitle: { color: '#fff', fontWeight: '600', fontSize: '15px' },
  statusTag: { padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '700', whiteSpace: 'nowrap' },
  taskDesc: { color: 'rgba(255,255,255,0.5)', fontSize: '13px', margin: '0 0 12px', lineHeight: '1.5' },
  taskMeta: { color: 'rgba(255,255,255,0.35)', fontSize: '12px' },
}
