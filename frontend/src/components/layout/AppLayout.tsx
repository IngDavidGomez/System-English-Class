import { useState, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { BookOpen, CalendarDays, ChartNoAxesCombined, CheckSquare, GraduationCap, LayoutDashboard, LogOut, Menu, Users, Video, Bell, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
const links = [
  ['/', 'Inicio', LayoutDashboard], ['/groups', 'Grupos', Users], ['/materials', 'Materiales', BookOpen],
  ['/assignments', 'Tareas', CheckSquare], ['/attendance', 'Asistencia', GraduationCap], ['/grades', 'Calificaciones', ChartNoAxesCombined],
  ['/meetings', 'Videollamadas', Video], ['/calendar', 'Calendario', CalendarDays],
] as const;
export function AppLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false); const { user, logout } = useAuth();
  return <div className="app-shell">
    {open && <button className="backdrop" aria-label="Cerrar navegación" onClick={() => setOpen(false)} />}
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="brand"><span className="brand-mark">E</span><div><strong>English Class</strong><small>Learning platform</small></div><button className="icon-button close-menu" onClick={() => setOpen(false)}><X size={20}/></button></div>
      <nav>{links.map(([to, text, Icon]) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)}><Icon size={19}/><span>{text}</span></NavLink>)}</nav>
      <div className="sidebar-foot"><div className="mini-avatar">{user?.firstName[0]}{user?.lastName[0]}</div><div className="identity"><strong>{user?.firstName} {user?.lastName}</strong><small>{user?.role.name}</small></div><button className="icon-button" title="Cerrar sesión" onClick={logout}><LogOut size={18}/></button></div>
    </aside>
    <div className="main-area"><header className="topbar"><button className="icon-button menu-button" onClick={() => setOpen(true)}><Menu/></button><div className="topbar-title">Aula virtual</div><NavLink className="notification-button" to="/notifications"><Bell size={20}/><span /></NavLink><div className="avatar">{user?.firstName[0]}{user?.lastName[0]}</div></header><main>{children}</main></div>
  </div>;
}
