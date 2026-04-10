import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const NAV_LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/students', label: 'Students', icon: '👨‍🎓' },
  { to: '/tasks', label: 'Tasks', icon: '📋' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'AD';

  return (
    <nav className="navbar">
      <NavLink to="/dashboard" className="navbar-brand">
        <div className="logo-icon">🎓</div>
        <span>EduTask</span>
      </NavLink>

      <div className="navbar-nav">
        {NAV_LINKS.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <span>{icon}</span>
            <span>{label}</span>
          </NavLink>
        ))}
      </div>

      <div className="navbar-end">
        <div className="user-badge">
          <div className="user-avatar">{initials}</div>
          <span>{user?.name || 'Admin'}</span>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
          🚪 Logout
        </button>
      </div>
    </nav>
  );
}
