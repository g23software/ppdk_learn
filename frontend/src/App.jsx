import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Home from './app/Home.jsx';
import ChildLogin from './features/auth/ChildLogin.jsx';
import ChildHome from './features/child-home/ChildHome.jsx';
import TeacherRoutes from './features/teacher-dashboard/TeacherRoutes.jsx';

// Each part adds its own route here (child pages: M2, activities: M3).
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/child/login" element={<ChildLogin />} />
        <Route path="/child/activities" element={<ChildHome />} />
        <Route path="/child/home" element={<Navigate to="/child/activities" replace />} />
        <Route path="/teacher/*" element={<TeacherRoutes />} />
      </Routes>
    </BrowserRouter>
  );
}