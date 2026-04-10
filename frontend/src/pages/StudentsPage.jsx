import { useState, useEffect, useCallback } from 'react';
import { studentAPI } from '../services/api';
import toast from 'react-hot-toast';
import ConfirmDialog from '../components/ConfirmDialog';

const CLASSES = ['1','2','3','4','5','6','7','8','9','10','11','12'];
const SECTIONS = ['A','B','C','D','E'];

const INIT_FORM = { name: '', class: '', section: '', rollNumber: '', email: '' };

function StudentModal({ isOpen, onClose, onSave, editData }) {
  const [form, setForm] = useState(INIT_FORM);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editData) {
      setForm({
        name: editData.name || '',
        class: editData.class || '',
        section: editData.section || '',
        rollNumber: editData.rollNumber || '',
        email: editData.email || '',
      });
    } else {
      setForm(INIT_FORM);
    }
  }, [editData, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.class || !form.section || !form.rollNumber) {
      toast.error('Please fill all required fields');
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
          <h2>{editData ? '✏️ Edit Student' : '➕ Add Student'}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose} disabled={loading}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input name="name" className="form-input" placeholder="e.g. Ahmed Khan" value={form.name} onChange={handleChange} disabled={loading} required />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Class *</label>
                <select name="class" className="form-input" value={form.class} onChange={handleChange} disabled={loading} required>
                  <option value="">Select class</option>
                  {CLASSES.map((c) => <option key={c} value={c}>Class {c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Section *</label>
                <select name="section" className="form-input" value={form.section} onChange={handleChange} disabled={loading} required>
                  <option value="">Select section</option>
                  {SECTIONS.map((s) => <option key={s} value={s}>Section {s}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Roll Number *</label>
              <input name="rollNumber" className="form-input" placeholder="e.g. 001" value={form.rollNumber} onChange={handleChange} disabled={loading} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email (optional)</label>
              <input name="email" type="email" className="form-input" placeholder="student@school.edu" value={form.email} onChange={handleChange} disabled={loading} />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={loading}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading || !form.name || !form.class || !form.section || !form.rollNumber}>
              {loading ? 'Saving...' : editData ? '💾 Update' : '➕ Add Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterClass, setFilterClass] = useState('');
  const [filterSection, setFilterSection] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (filterClass) params.class = filterClass;
      if (filterSection) params.section = filterSection;
      const res = await studentAPI.getAll(params);
      setStudents(res.data.students || []);
    } catch {
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  }, [search, filterClass, filterSection]);

  useEffect(() => {
    const delay = setTimeout(fetchStudents, 300);
    return () => clearTimeout(delay);
  }, [fetchStudents]);

  const openAdd = () => { setEditData(null); setModalOpen(true); };
  const openEdit = (s) => { setEditData(s); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditData(null); };

  const handleSave = async (form) => {
    try {
      if (editData) {
        await studentAPI.update(editData._id, form);
        toast.success('Student updated successfully ✅');
      } else {
        await studentAPI.create(form);
        toast.success('Student added successfully 🎉');
      }
      fetchStudents();
    } catch (err) {
      const msg = err.response?.data?.message || 'Operation failed';
      toast.error(msg);
      throw err;
    }
  };

  const handleDelete = async () => {
    try {
      await studentAPI.delete(deleteTarget._id);
      toast.success('Student deleted');
      setDeleteTarget(null);
      fetchStudents();
    } catch (err) {
      const msg = err.response?.data?.message || 'Delete failed';
      toast.error(msg);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1>👨‍🎓 Students</h1>
          <p>{students.length} student{students.length !== 1 ? 's' : ''} found</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd} id="add-student-btn">
          ➕ Add Student
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="card" style={{ marginBottom: '1.25rem', padding: '1rem' }}>
        <div className="search-bar">
          <div className="search-wrapper" style={{ flex: 2 }}>
            <span className="search-icon">🔍</span>
            <input
              className="form-input search-input"
              placeholder="Search by name or roll number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              id="student-search"
            />
          </div>
          <select
            className="form-input"
            style={{ minWidth: 130 }}
            value={filterClass}
            onChange={(e) => setFilterClass(e.target.value)}
            id="filter-class"
          >
            <option value="">All Classes</option>
            {CLASSES.map((c) => <option key={c} value={c}>Class {c}</option>)}
          </select>
          <select
            className="form-input"
            style={{ minWidth: 130 }}
            value={filterSection}
            onChange={(e) => setFilterSection(e.target.value)}
            id="filter-section"
          >
            <option value="">All Sections</option>
            {['A','B','C','D','E'].map((s) => <option key={s} value={s}>Section {s}</option>)}
          </select>
          {(search || filterClass || filterSection) && (
            <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setFilterClass(''); setFilterSection(''); }}>
              ✕ Clear
            </button>
          )}
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div className="loading-container">
            <div className="spinner" />
            <p>Loading students...</p>
          </div>
        ) : students.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">👤</div>
            <h3>No students found</h3>
            <p>{search || filterClass || filterSection ? 'Try adjusting your filters' : 'Add your first student to get started'}</p>
            {!search && !filterClass && !filterSection && (
              <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={openAdd}>
                ➕ Add Student
              </button>
            )}
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student</th>
                  <th>Class</th>
                  <th>Section</th>
                  <th>Roll No.</th>
                  <th>Email</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s, i) => (
                  <tr key={s._id}>
                    <td style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>{i + 1}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <div style={{
                          width: 34, height: 34, borderRadius: '50%',
                          background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '0.75rem', fontWeight: 800, color: '#fff', flexShrink: 0,
                        }}>
                          {s.name.charAt(0).toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 600 }}>{s.name}</span>
                      </div>
                    </td>
                    <td>
                      <span style={{ padding: '0.2rem 0.6rem', background: 'rgba(99,102,241,0.12)', color: '#818cf8', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 700 }}>
                        Class {s.class}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{s.section}</td>
                    <td>
                      <code style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{s.rollNumber}</code>
                    </td>
                    <td style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                      {s.email || <span style={{ opacity: 0.4 }}>—</span>}
                    </td>
                    <td style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>
                      {new Date(s.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button
                          className="btn btn-ghost btn-sm btn-icon"
                          onClick={() => openEdit(s)}
                          title="Edit student"
                          style={{ fontSize: '0.9rem' }}
                        >
                          ✏️
                        </button>
                        <button
                          className="btn btn-danger btn-sm btn-icon"
                          onClick={() => setDeleteTarget(s)}
                          title="Delete student"
                          style={{ fontSize: '0.9rem' }}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <StudentModal
        isOpen={modalOpen}
        onClose={closeModal}
        onSave={handleSave}
        editData={editData}
      />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Student"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This will also delete all their assigned tasks.`}
        confirmLabel="Delete Student"
      />
    </div>
  );
}
