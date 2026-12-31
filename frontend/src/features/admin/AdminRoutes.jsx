// All admin pages. App.jsx mounts this at /admin/*.
import { Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout, { RequireAdmin } from './AdminLayout.jsx';
import TeacherLogin from '../teacher-dashboard/TeacherLogin.jsx';
import AdminUsers from './AdminUsers.jsx';
import ActivityContent from '../content/ActivityContent.jsx';
import AdminAudit from './AdminAudit.jsx';

export default function AdminRoutes() {
  return (
    <Routes>
      <Route path="login" element={<TeacherLogin title="Admin login" subtitle="Manage accounts, classes and activities." />} />
      <Route element={<RequireAdmin />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Navigate to="users" replace />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="content" element={<ActivityContent />} />
          <Route path="audit" element={<AdminAudit />} />
        </Route>
      </Route>
    </Routes>
  );
}
