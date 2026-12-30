import { useState } from 'react';
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { session, downloadAttemptsCsv, STAFF_ROLES } from './api.js';
import { useApiErrorHandler } from './useApiErrorHandler.js';
import { Icon } from './Icon.jsx';
import './teacher.css';

// Hides staff pages from anyone without a teacher or admin session.
// The real protection is the server's authorize() middleware.
export function RequireTeacher() {
  const current = session.get();
  if (!STAFF_ROLES.includes(current?.user?.role)) return <Navigate to="/teacher/login" replace />;
  return <Outlet />;
}

// Admin pages: a teacher is sent back to the dashboard.
export function RequireAdmin() {
  if (session.get()?.user?.role !== 'admin') return <Navigate to="/teacher" replace />;
  return <Outlet />;
}

export default function TeacherLayout() {
  const navigate = useNavigate();
  const handleApiError = useApiErrorHandler();
  const user = session.get()?.user;
  const admin = user?.role === 'admin';
  const roleLabel = admin ? 'Admin' : 'Teacher';
  const [exportError, setExportError] = useState('');
  const [query, setQuery] = useState('');

  function handleSearch(e) {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/teacher/children?q=${encodeURIComponent(q)}` : '/teacher/children');
  }

  function logout() {
    session.clear();
    navigate('/teacher/login', { replace: true });
  }

  async function handleExport() {
    setExportError('');
    try {
      await downloadAttemptsCsv();
    } catch (err) {
      setExportError(handleApiError(err));
    }
  }

  return (
    <div className="teacher t-shell">
      <aside className="t-sidebar">
        <div className="t-brand">
          <span className="t-brand-mark" aria-hidden="true">P</span>
          <span>
            <strong>PPDK Learn</strong>
            <small>{roleLabel}</small>
          </span>
        </div>

        <form className="t-search t-sidebar-search" role="search" onSubmit={handleSearch}>
          <Icon name="search" size={16} />
          <label className="sr-only" htmlFor="t-sidebar-q">Search children</label>
          <input id="t-sidebar-q" type="search" placeholder="Search children…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </form>

        <nav className="t-nav" aria-label="Teacher">
          <p className="t-nav-label">Class</p>
          <NavLink to="/teacher" end className="t-nav-item">
            <Icon name="grid" /> Dashboard
          </NavLink>
          <NavLink to="/teacher/children" className="t-nav-item">
            <Icon name="users" /> Children
          </NavLink>
          <NavLink to="/teacher/activities" className="t-nav-item">
            <Icon name="puzzle" /> Activities
          </NavLink>
          <p className="t-nav-label t-nav-label-gap">Reports</p>
          <NavLink to="/teacher/reports" className="t-nav-item">
            <Icon name="calendar" /> Progress report
          </NavLink>
          <button type="button" className="t-nav-item" onClick={handleExport}>
            <Icon name="download" /> Export CSV
          </button>
          {exportError && <p className="t-error t-small" role="alert">{exportError}</p>}
          {admin && (
            <>
              <p className="t-nav-label t-nav-label-gap">Admin</p>
              <NavLink to="/teacher/admin/users" className="t-nav-item"><Icon name="users" /> Users &amp; classes</NavLink>
              <NavLink to="/teacher/admin/content" className="t-nav-item"><Icon name="puzzle" /> Activity content</NavLink>
              <NavLink to="/teacher/admin/audit" className="t-nav-item"><Icon name="shield" /> Audit log</NavLink>
            </>
          )}
        </nav>

        <div className="t-sidebar-user">
          <span className="t-avatar t-avatar-teacher" aria-hidden="true">{user?.name?.[0] ?? 'T'}</span>
          <span className="t-sidebar-name">
            <strong>{user?.name}</strong>
            <small>{roleLabel}</small>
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
