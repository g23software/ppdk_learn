// All teacher pages. App.jsx mounts this at /teacher/*.
import { Route, Routes } from 'react-router-dom';
import TeacherLayout, { RequireTeacher } from './TeacherLayout.jsx';
import TeacherLogin from './TeacherLogin.jsx';
import TeacherDashboard from './TeacherDashboard.jsx';
import ChildSettings from './ChildSettings.jsx';
import ChildDetail from './ChildDetail.jsx';
import ChildrenPage from './ChildrenPage.jsx';
import ActivitiesPage from './ActivitiesPage.jsx';
import ReportsPage from './ReportsPage.jsx';
import ActivityDetail from './ActivityDetail.jsx';
import ChildPlan from './ChildPlan.jsx';
import ActivityContent from '../content/ActivityContent.jsx';

export default function TeacherRoutes() {
  return (
    <Routes>
      <Route path="login" element={<TeacherLogin />} />
      <Route element={<RequireTeacher />}>
        <Route element={<TeacherLayout />}>
          <Route index element={<TeacherDashboard />} />
          <Route path="children" element={<ChildrenPage />} />
          <Route path="activities" element={<ActivitiesPage />} />
          <Route path="activities/:id" element={<ActivityDetail />} />
          <Route path="content" element={<ActivityContent />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="children/:id" element={<ChildDetail />} />
          <Route path="children/:id/settings" element={<ChildSettings />} />
          <Route path="children/:id/plan" element={<ChildPlan />} />
        </Route>
      </Route>
    </Routes>
  );
}
