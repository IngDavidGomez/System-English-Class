import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppLayout } from './components/layout/AppLayout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { GroupsPage } from './pages/GroupsPage';
import { AssignmentsPage } from './pages/AssignmentsPage';
import { ResourcePage } from './pages/ResourcePage';

function ProtectedRoutes() {
  const { user, loading } = useAuth();
  if (loading) return <div className="screen-center"><div className="spinner" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  return <AppLayout><Routes>
    <Route path="/" element={<DashboardPage />} />
    <Route path="/groups" element={<GroupsPage />} />
    <Route path="/assignments" element={<AssignmentsPage />} />
    <Route path="/materials" element={<ResourcePage title="Materiales" endpoint="/materials" empty="No hay materiales publicados." />} />
    <Route path="/attendance" element={<ResourcePage title="Asistencia" endpoint="/attendance" empty="Aún no hay registros de asistencia." />} />
    <Route path="/grades" element={<ResourcePage title="Calificaciones" endpoint="/grades" empty="Aún no hay calificaciones." />} />
    <Route path="/meetings" element={<ResourcePage title="Videollamadas" endpoint="/meetings" empty="No hay videollamadas programadas." />} />
    <Route path="/calendar" element={<ResourcePage title="Calendario académico" endpoint="/calendar" empty="No hay eventos próximos." />} />
    <Route path="/notifications" element={<ResourcePage title="Notificaciones" endpoint="/notifications" empty="Estás al día." />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></AppLayout>;
}
export default function App() { return <AuthProvider><Routes><Route path="/login" element={<LoginPage />} /><Route path="/*" element={<ProtectedRoutes />} /></Routes></AuthProvider>; }
