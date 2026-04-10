import { useState, useEffect, useCallback } from 'react';
import { studentAPI, taskAPI } from '../services/api';
import toast from 'react-hot-toast';
import ConfirmDialog from '../components/ConfirmDialog';

const INIT_FORM = { title: '', description: '', studentId: '', dueDate: '', status: 'pending' };

function TaskModal({ isOpen, onClose, onSave, editData, students }) {
  const [form, setForm] = useState(INIT_FORM);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editData) {
      setForm({
        title: editData.title || '',
        description: editData.description || '',
        studentId: editData.studentId?._id || editData.studentId || '',
        dueDate: editData.dueDate ? editData.dueDate.slice(0, 10) : '',
        status: editData.status || 'pending',
      });
    } else {
      setForm(INIT_FORM);
    }
  }, [editData, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.studentId || !form.dueDate) {
      toast.error('Title, student, and due date are required');
      return;
    }
    setLoading(true);
    try {
      await onSave(form);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{editData ? '✏️ Edit Task' : '📋 Assign Task'}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose} disabled={loading}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Task Title *</label>
              <input name="title" className="form-input" placeholder="e.g. Math Assignment" value={form.title} onChange={handleChange} disabled={loading} required />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                name="description"
                className="form-input"
                placeholder="Task description or instructions..."
                value={form.description}
                onChange={handleChange}
                disabled={loading}
                rows={3}
                style={{ resize: 'vertical' }}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Assign to Student *</label>
              <select name="studentId" className="form-input" value={form.studentId} onChange={handleChange} disabled={loading} required>
                <option value="">Select a student</option>
                {students.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} — Class {s.class}{s.section} (Roll #{s.rollNumber})
                  </option>
                ))}
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Due Date *</label>
                <input name="dueDate" type="date" className="form-input" value={form.dueDate} onChange={handleChange} disabled={loading} required />
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select name="status" className="form-input" value={form.status} onChange={handleChange} disabled={loading}>
                  <option value="pending">⏳ Pending</option>
                  <option value="completed">✅ Completed</option>
                </select>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={loading}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading || !form.title || !form.studentId || !form.dueDate}>
              {loading ? 'Saving...' : editData ? '💾 Update Task' : '📋 Assign Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStudent, setFilterStudent] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  // Load students for dropdown
  useEffect(() => {
    studentAPI.getAll().then((res) => setStudents(res.data.students || [])).catch(() => {});
  }, []);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (filterStudent) params.studentId = filterStudent;
      if (filterStatus) params.status = filterStatus;
      const res = await taskAPI.getAll(params);
      setTasks(res.data.tasks || []);
    } catch {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [search, filterStudent, filterStatus]);

  useEffect(() => {
    const t = setTimeout(fetchTasks, 300);
    return () => clearTimeout(t);
  }, [fetchTasks]);

  const openAdd = () => { setEditData(null); setModalOpen(true); };
  const openEdit = (t) => { setEditData(t); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditData(null); };

  const handleSave = async (form) => {
    try {
      if (editData) {
        await taskAPI.update(editData._id, form);
        toast.success('Task updated ✅');
      } else {
        await taskAPI.create(form);
        toast.success('Task assigned 🎉');
      }
      fetchTasks();
    } catch (err) {
      const msg = err.response?.data?.message || 'Operation failed';
      toast.error(msg);
      throw err;
    }
  };

  const handleDelete = async () => {
    try {
      await taskAPI.delete(deleteTarget._id);
      toast.success('Task deleted');
      setDeleteTarget(null);
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleToggleStatus = async (task) => {
    setTogglingId(task._id);
    try {
      await taskAPI.toggleStatus(task._id, task.status);
      const newStatus = task.status === 'pending' ? 'completed' : 'pending';
      toast.success(`Task marked as ${newStatus}`);
      fetchTasks();
    } catch {
      toast.error('Failed to update status');
    } finally {
      setTogglingId(null);
    }
  };

  const isOverdue = (task) => {
    if (task.status === 'completed') return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(task.dueDate);
    due.setHours(0, 0, 0, 0);
    return due < today;
  };

  const clearFilters = () => {
    setSearch('');
    setFilterStudent('');
    setFilterStatus('');
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1>📋 Tasks</h1>
          <p>{tasks.length} task{tasks.length !== 1 ? 's' : ''} found</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd} id="assign-task-btn">
          ➕ Assign Task
        </button>
      </div>

      {/* Filter Bar */}
      <div className="card" style={{ marginBottom: '1.25rem', padding: '1rem' }}>
        <div className="search-bar">
          <div className="search-wrapper" style={{ flex: 2 }}>
            <span className="search-icon">🔍</span>
            <input
              className="form-input search-input"
              placeholder="Search tasks by title or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              id="task-search"
            />
          </div>
          <select
            className="form-input"
            style={{ minWidth: 160 }}
            value={filterStudent}
            onChange={(e) => setFilterStudent(e.target.value)}
            id="filter-student"
          >
            <option value="">All Students</option>
            {students.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name} (Cl.{s.class}{s.section})
              </option>
            ))}
          </select>
          <select
            className="form-input"
            style={{ minWidth: 140 }}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            id="filter-status"
          >
            <option value="">All Statuses</option>
            <option value="pending">⏳ Pending</option>
            <option value="completed">✅ Completed</option>
          </select>
          {(search || filterStudent || filterStatus) && (
            <button className="btn btn-ghost btn-sm" onClick={clearFilters}>✕ Clear</button>
          )}
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div className="loading-container">
            <div className="spinner" />
            <p>Loading tasks...</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📝</div>
            <h3>No tasks found</h3>
            <p>{search || filterStudent || filterStatus
              ? 'Try adjusting your filters'
              : 'Assign your first task to a student'}
            </p>
            {!search && !filterStudent && !filterStatus && (
              <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={openAdd}>
                ➕ Assign Task
              </button>
            )}
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Task</th>
                  <th>Student</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Toggle</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((t, i) => {
                  const overdue = isOverdue(t);
                  const isCompleted = t.status === 'completed';
                  return (
                    <tr key={t._id} style={{ opacity: isCompleted ? 0.6 : 1 }}>
                      <td style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>{i + 1}</td>
                      <td>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.9rem', textDecoration: isCompleted ? 'line-through' : 'none' }}>{t.title}</div>
                          {t.description && (
                            <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginTop: '0.15rem', maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textDecoration: isCompleted ? 'line-through' : 'none' }}>
                              {t.description}
                            </div>
                          )}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div style={{
                            width: 28, height: 28, borderRadius: '50%',
                            background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '0.65rem', fontWeight: 800, color: '#fff', flexShrink: 0,
                          }}>
                            {(t.studentId?.name || '?').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{t.studentId?.name || 'Unknown'}</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>
                              Cl.{t.studentId?.class}{t.studentId?.section} · #{t.studentId?.rollNumber}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span style={{ fontSize: '0.85rem', color: overdue ? '#ef4444' : 'var(--color-text-muted)' }}>
                          {new Date(t.dueDate).toLocaleDateString()}
                          {overdue && <span className="tag-overdue">OVERDUE</span>}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${t.status === 'completed' ? 'badge-completed' : 'badge-pending'}`}>
                          {t.status === 'completed' ? '✅' : '⏳'} {t.status}
                        </span>
                      </td>
                      <td>
                        <button
                          className={`btn btn-sm ${t.status === 'completed' ? 'btn-ghost' : 'btn-success'}`}
                          onClick={() => handleToggleStatus(t)}
                          disabled={togglingId === t._id}
                          title={t.status === 'pending' ? 'Mark as completed' : 'Mark as pending'}
                          style={{ minWidth: 80 }}
                        >
                          {togglingId === t._id ? '...' : t.status === 'pending' ? '✅ Done' : '↩️ Reset'}
                        </button>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <button
                            className="btn btn-ghost btn-sm btn-icon"
                            onClick={() => openEdit(t)}
                            title="Edit task"
                          >
                            ✏️
                          </button>
                          <button
                            className="btn btn-danger btn-sm btn-icon"
                            onClick={() => setDeleteTarget(t)}
                            title="Delete task"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <TaskModal
        isOpen={modalOpen}
        onClose={closeModal}
        onSave={handleSave}
        editData={editData}
        students={students}
      />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Task"
        message={`Are you sure you want to delete the task "${deleteTarget?.title}"?`}
        confirmLabel="Delete Task"
      />
    </div>
  );
}
