import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { session } from '../teacher-dashboard/api.js';
import { Icon } from '../teacher-dashboard/Icon.jsx';
import '../teacher-dashboard/teacher.css';
import './admin.css';

// Hides admin pages from anyone without an admin session; a teacher goes to the dashboard.
// The real protection is authorize('admin') on /api/admin.
export function RequireAdmin() {
  const role = session.get()?.user?.role;
  if (role === 'teacher') return <Navigate to="/teacher" replace />;
  if (role !== 'admin') return <Navigate to="/admin/login" replace />;
  return <Outlet />;
}

export default function AdminLayout() {
  const navigate = useNavigate();
  const user = session.get()?.user;

  function logout() {
    session.clear();
    navigate('/admin/login', { replace: true });
  }

  return (
    <div className="teacher t-shell">
      <aside className="t-sidebar">
        <div className="t-brand">
          <span className="t-brand-mark" aria-hidden="true">P</span>
          <span>
            <strong>PPDK Learn</strong>
            <small>Admin</small>
          </span>
        </div>

        <nav className="t-nav" aria-label="Admin">
          <p className="t-nav-label">Manage</p>
          <NavLink to="/admin/users" className="t-nav-item"><Icon name="users" /> Users &amp; classes</NavLink>
          <NavLink to="/admin/content" className="t-nav-item"><Icon name="puzzle" /> Activity content</NavLink>
          <p className="t-nav-label t-nav-label-gap">Security</p>
          <NavLink to="/admin/audit" className="t-nav-item"><Icon name="shield" /> Audit log</NavLink>
        </nav>

        <div className="t-sidebar-user">
          <span className="t-avatar t-avatar-teacher" aria-hidden="true">{user?.name?.[0] ?? 'A'}</span>
          <span className="t-sidebar-name">
            <strong>{user?.name}</strong>
            <small>Admin</small>
          </span>
          <button type="button" className="t-icon-btn" onClick={logout} aria-label="Log out" title="Log out">
            <Icon name="logout" />
          </button>
        </div>
      </aside>

      <main className="t-main">
        <Outlet />
      </main>
    </div>
  );
}
