import { useQuery } from '@tanstack/react-query';
import { CalendarDays, CheckSquare, Clock, Plus, Search } from 'lucide-react';
import { api } from '../services/api';
import type { Assignment } from '../types';
import { useAuth } from '../context/AuthContext';
export function AssignmentsPage() {
  const { user } = useAuth(); const { data = [], isLoading } = useQuery<Assignment[]>({ queryKey: ['assignments'], queryFn: async () => (await api.get('/assignments')).data });
  return <div className="page"><div className="page-heading action-heading"><div><span className="eyebrow">ACTIVIDADES</span><h1>Tareas</h1><p>Consulta fechas, entregas y calificaciones.</p></div>{user?.role.name !== 'STUDENT' && <button className="primary-button compact"><Plus size={18}/> Nueva tarea</button>}</div><div className="toolbar"><div className="search"><Search size={18}/><input placeholder="Buscar tarea…"/></div><select><option>Todas</option><option>Publicadas</option><option>Borradores</option></select></div>
    <section className="table-panel">{isLoading ? <div className="loading-block">Cargando tareas…</div> : data.length === 0 ? <div className="empty small"><div><CheckSquare/></div><h2>No hay tareas</h2><p>Las actividades aparecerán aquí.</p></div> : <div className="assignment-list">{data.map(item => { const overdue = new Date(item.dueDate) < new Date(); return <article key={item.id}><div className={`assignment-icon ${overdue ? 'danger' : ''}`}><CheckSquare/></div><div className="assignment-main"><div><h3>{item.title}</h3><span>{item.groups.map(g => g.group.name).join(', ')}</span></div><p>{item.description ?? 'Sin descripción adicional.'}</p></div><div className="assignment-date"><span><CalendarDays size={16}/>{new Intl.DateTimeFormat('es', { dateStyle: 'medium' }).format(new Date(item.dueDate))}</span><small className={overdue ? 'text-danger' : ''}><Clock size={14}/>{overdue ? 'Fecha vencida' : 'Pendiente'}</small></div><div className="score"><strong>{item.maxScore}</strong><span>puntos</span></div></article>})}</div>}</section>
  </div>;
}
