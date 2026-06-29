import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, BookOpen, CalendarClock, CheckCircle2, Users, Video } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
export function DashboardPage() {
  const { user } = useAuth(); const { data = {}, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: async () => (await api.get('/dashboard')).data });
  const stats = user?.role.name === 'STUDENT' ? [
    ['Mis grupos', data.groups ?? 0, Users, 'blue'], ['Tareas pendientes', data.pendingAssignments ?? 0, BookOpen, 'amber'], ['Próximas clases', data.upcomingMeetings ?? 0, Video, 'green'], ['Notificaciones', data.unreadNotifications ?? 0, CheckCircle2, 'purple'],
  ] : [['Grupos activos', data.groups ?? 0, Users, 'blue'], ['Estudiantes', data.students ?? 0, Users, 'green'], ['Tareas creadas', data.assignments ?? 0, BookOpen, 'amber'], ['Próximas clases', data.upcomingMeetings ?? 0, Video, 'purple']];
  return <div className="page"><div className="page-heading"><div><span className="eyebrow">RESUMEN ACADÉMICO</span><h1>Hola, {user?.firstName} <span>👋</span></h1><p>Esto es lo que está pasando en tus clases hoy.</p></div><div className="date-chip"><CalendarClock size={18}/>{new Intl.DateTimeFormat('es', { dateStyle: 'long' }).format(new Date())}</div></div>
    <div className="stats-grid">{stats.map(([label, value, Icon, color]) => <article className="stat-card" key={String(label)}><div className={`stat-icon ${color}`}><Icon size={22}/></div><div><span>{label}</span><strong>{isLoading ? '—' : String(value)}</strong></div><ArrowUpRight className="stat-arrow" size={18}/></article>)}</div>
    <div className="dashboard-grid"><section className="panel wide"><div className="panel-head"><div><h2>Progreso del curso</h2><p>Tu avance durante este periodo</p></div><button>Ver reporte</button></div><div className="progress-summary"><div className="progress-ring" style={{'--progress': '72%'} as React.CSSProperties}><strong>72%</strong><span>completado</span></div><div className="skill-bars">{[['Grammar',78],['Vocabulary',66],['Listening',71],['Speaking',62]].map(([name, value]) => <div key={String(name)}><div><span>{name}</span><strong>{value}%</strong></div><div className="bar"><i style={{width: `${value}%`}}/></div></div>)}</div></div></section>
      <section className="panel"><div className="panel-head"><div><h2>Próximamente</h2><p>Agenda de la semana</p></div></div><div className="timeline"><div><b>30</b><span>JUN</span><p><strong>Conversation Practice</strong><small>6:00 p. m. · Jitsi Meet</small></p></div><div><b>02</b><span>JUL</span><p><strong>Grammar Review</strong><small>Entrega · 11:59 p. m.</small></p></div><div><b>04</b><span>JUL</span><p><strong>Listening Workshop</strong><small>5:00 p. m. · Aula virtual</small></p></div></div></section></div>
  </div>;
}
