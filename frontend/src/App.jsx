import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import TeacherRoutes from './features/teacher-dashboard/TeacherRoutes.jsx';

// Each part adds its own route here (child pages: M2, activities: M3).
function Home() {
  return (
    <main style={{ padding: 32 }}>
      <h1>PPDK Learn</h1>
      <p><Link to="/teacher">Teacher dashboard</Link></p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/teacher/*" element={<TeacherRoutes />} />
      </Routes>
    </BrowserRouter>
  );
}
