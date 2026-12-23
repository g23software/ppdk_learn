import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Home from './app/Home.jsx';
import ChildLogin from './features/auth/ChildLogin.jsx';
import ChildHome from './features/child-home/ChildHome.jsx';
import ActivityPlay from './activities/core/ActivityPlay.jsx';
import TeacherRoutes from './features/teacher-dashboard/TeacherRoutes.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/child/login" element={<ChildLogin />} />
        <Route path="/child/activities" element={<ChildHome />} />
        <Route path="/child/home" element={<Navigate to="/child/activities" replace />} />
        <Route path="/child/play/:activityId" element={<ActivityPlay />} />
        <Route path="/teacher/*" element={<TeacherRoutes />} />
      </Routes>
    </BrowserRouter>
  );
}