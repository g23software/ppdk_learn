import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Home from './app/Home.jsx';
import ChildLogin from './features/auth/ChildLogin.jsx';
import ChildHome from './features/child-home/ChildHome.jsx';
import ActivityPlay from './activities/core/ActivityPlay.jsx';
import TeacherRoutes from './features/teacher-dashboard/TeacherRoutes.jsx';
import AdminRoutes from './features/admin/AdminRoutes.jsx';
import FeedbackLayer from './features/feedback/FeedbackLayer.jsx';
import RewardsPage from './features/feedback/RewardsPage.jsx';
import TimingPage from './features/feedback/TimingPage.jsx';
import { preloadSounds } from './services/audio-manager.js';

// Feedback sounds are made once at start, so a tap never waits for audio (AD4).
preloadSounds();

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/child/login" element={<ChildLogin />} />
        <Route path="/child/activities" element={<ChildHome />} />
        <Route path="/child/home" element={<Navigate to="/child/activities" replace />} />
        <Route path="/child/play/:activityId" element={<ActivityPlay />} />
        <Route path="/child/rewards" element={<RewardsPage />} />
        <Route path="/debug/timing" element={<TimingPage />} />
        <Route path="/teacher/*" element={<TeacherRoutes />} />
        <Route path="/admin/*" element={<AdminRoutes />} />
      </Routes>
      <FeedbackLayer />
    </BrowserRouter>
  );
}