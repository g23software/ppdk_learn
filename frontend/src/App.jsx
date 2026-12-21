import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import TeacherRoutes from './features/teacher-dashboard/TeacherRoutes.jsx';
import ActivityPlay from './activities/core/ActivityPlay.jsx';

// Each part adds its own route here (child pages: M2, activities: M3).
function Home() {
  return (
    <main style={{ padding: 32 }}>
      <h1>PPDK Learn</h1>
      <p><Link to="/activities/count-apples">Play Count the apples</Link></p>
      <p><Link to="/teacher">Teacher dashboard</Link></p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/activities" element={<div aria-hidden="true" />} />
        <Route path="/activities/:activityId" element={<ActivityPlay />} />
        <Route path="/teacher/*" element={<TeacherRoutes />} />
      </Routes>
    </BrowserRouter>
  );
}
