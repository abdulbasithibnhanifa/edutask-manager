import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { studentAPI, taskAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';

const StatCard = ({ icon, label, value, color, bg }) => (
  <div className="stat-card">
    <div className="stat-icon" style={{ background: bg, color }}>
      {icon}
    </div>
    <div className="stat-info">
      <h3>{value}</h3>
      <p>{label}</p>
    </div>
  </div>
);

export default function DashboardPage() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [studentsRes, tasksRes] = await Promise.all([
          studentAPI.getAll(),
          taskAPI.getAll(),
        ]);
        setStudents(studentsRes.data.students || []);
        setTasks(tasksRes.data.tasks || []);
      } catch {
        // handled by interceptor
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const totalStudents = students.length;
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const pendingTasks = tasks.filter((t) => t.status === 'pending').length;

  const recentStudents = [...students].slice(0, 5);
  const recentTasks = [...tasks].slice(0, 5);

  const isOverdue = (dueDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    return due < today;
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1>📊 Dashboard</h1>
          <p>Welcome back, {user?.name}! Here's your school overview.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link to="/students" className="btn btn-ghost btn-sm">Manage Students →</Link>
          <Link to="/tasks" className="btn btn-primary btn-sm">+ New Task</Link>
        </div>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="spinner" />
          <p>Loading dashboard...</p>
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className="stats-grid">
            <StatCard
              icon="👨‍🎓"
              label="Total Students"
              value={totalStudents}
              color="#6366f1"
              bg="rgba(99,102,241,0.15)"
            />
            <StatCard
              icon="📋"
              label="Total Tasks"
              value={totalTasks}
              color="#06b6d4"
              bg="rgba(6,182,212,0.15)"
            />
            <StatCard
              icon="✅"
              label="Completed Tasks"
              value={completedTasks}
              color="#10b981"
              bg="rgba(16,185,129,0.15)"
            />
            <StatCard
              icon="⏳"
              label="Pending Tasks"
              value={pendingTasks}
              color="#f59e0b"
              bg="rgba(245,158,11,0.15)"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            {/* Recent Students */}
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>👨‍🎓 Recent Students</h2>
                <Link to="/students" style={{ fontSize: '0.8rem', color: 'var(--color-primary)', textDecoration: 'none' }}>
                  View all →
                </Link>
              </div>

              {recentStudents.length === 0 ? (
                <div className="empty-state" style={{ padding: '1.5rem' }}>
                  <div className="empty-icon">👤</div>
                  <p>No students yet</p>
                  <Link to="/students" className="btn btn-primary btn-sm" style={{ marginTop: '0.5rem' }}>
                    Add Student
                  </Link>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {recentStudents.map((s) => (
                    <div key={s._id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        padding: '0.6rem',
                        background: 'var(--color-surface-2)',
                        borderRadius: '8px',
                      }}
                    >
                      <div style={{
                        width: 36, height: 36, borderRadius: '50%',
                        background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.75rem', fontWeight: 800, color: '#fff', flexShrink: 0,
                      }}>
                        {s.name.charAt(0).toUpperCase()}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {s.name}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                          Class {s.class} · Section {s.section} · Roll #{s.rollNumber}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Tasks */}
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>📋 Recent Tasks</h2>
                <Link to="/tasks" style={{ fontSize: '0.8rem', color: 'var(--color-primary)', textDecoration: 'none' }}>
                  View all →
                </Link>
              </div>

              {recentTasks.length === 0 ? (
                <div className="empty-state" style={{ padding: '1.5rem' }}>
                  <div className="empty-icon">📝</div>
                  <p>No tasks yet</p>
                  <Link to="/tasks" className="btn btn-primary btn-sm" style={{ marginTop: '0.5rem' }}>
                    Assign Task
                  </Link>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {recentTasks.map((t) => {
                    const overdue = t.status === 'pending' && isOverdue(t.dueDate);
                    return (
                      <div key={t._id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.75rem',
                          padding: '0.6rem',
                          background: 'var(--color-surface-2)',
                          borderRadius: '8px',
                        }}
                      >
                        <div style={{ fontSize: '1.2rem', flexShrink: 0 }}>
                          {t.status === 'completed' ? '✅' : overdue ? '🔴' : '🟡'}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: '0.875rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {t.title}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                            {t.studentId?.name || 'Unknown'} · Due {new Date(t.dueDate).toLocaleDateString()}
                          </div>
                        </div>
                        <span className={`badge ${t.status === 'completed' ? 'badge-completed' : 'badge-pending'}`}>
                          {t.status}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
