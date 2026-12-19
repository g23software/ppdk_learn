import { Navigate, Outlet, useNavigate } from 'react-router-dom';
import { session } from './api.js';
import './teacher.css';

// Hides teacher pages from anyone without a teacher session.
// The real protection is the server's authorize('teacher') middleware.
export function RequireTeacher() {
  const current = session.get();
  if (current?.user?.role !== 'teacher') return <Navigate to="/teacher/login" replace />;
  return <Outlet />;
}

export default function TeacherLayout() {
  const navigate = useNavigate();
  const user = session.get()?.user;

  function logout() {
    session.clear();
    navigate('/teacher/login', { replace: true });
  }

  return (
    <div className="teacher">
      <header className="t-header">
        <span className="t-brand">PPDK Learn · Teacher</span>
        <span className="t-user">
          {user?.name}
          <button type="button" className="t-btn" onClick={logout}>Log out</button>
        </span>
      </header>
      <main className="t-main">
        <Outlet />
      </main>
    </div>
  );
}
