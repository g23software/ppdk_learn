// All teacher pages. App.jsx mounts this at /teacher/*.
import { Route, Routes } from 'react-router-dom';
import TeacherLayout, { RequireTeacher } from './TeacherLayout.jsx';
import TeacherLogin from './TeacherLogin.jsx';
import TeacherDashboard from './TeacherDashboard.jsx';
import ChildSettings from './ChildSettings.jsx';
import ChildDetail from './ChildDetail.jsx';

export default function TeacherRoutes() {
  return (
    <Routes>
      <Route path="login" element={<TeacherLogin />} />
      <Route element={<RequireTeacher />}>
        <Route element={<TeacherLayout />}>
          <Route index element={<TeacherDashboard />} />
          <Route path="children/:id" element={<ChildDetail />} />
          <Route path="children/:id/settings" element={<ChildSettings />} />
        </Route>
      </Route>
    </Routes>
  );
}
