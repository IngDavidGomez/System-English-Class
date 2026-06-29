import { useQuery } from '@tanstack/react-query';
import { BookOpen, Clock3, MoreHorizontal, Plus, Search, Users } from 'lucide-react';
import { api } from '../services/api';
import type { Group } from '../types';
import { useAuth } from '../context/AuthContext';
export function GroupsPage() {
  const { user } = useAuth(); const { data = [], isLoading } = useQuery<Group[]>({ queryKey: ['groups'], queryFn: async () => (await api.get('/groups')).data });
  return <div className="page"><div className="page-heading action-heading"><div><span className="eyebrow">ORGANIZACIÓN</span><h1>Grupos</h1><p>Administra tus clases y estudiantes.</p></div>{user?.role.name !== 'STUDENT' && <button className="primary-button compact"><Plus size={18}/> Nuevo grupo</button>}</div><div className="toolbar"><div className="search"><Search size={18}/><input placeholder="Buscar grupo…"/></div><select><option>Todos los niveles</option><option>A1</option><option>A2</option><option>B1</option><option>B2</option><option>C1</option></select></div>
    {isLoading ? <div className="loading-block">Cargando grupos…</div> : data.length === 0 ? <Empty text="No hay grupos creados todavía."/> : <div className="card-grid">{data.map(group => <article className="group-card" key={group.id}><div className="group-cover"><span>{group.level}</span><button><MoreHorizontal/></button><BookOpen size={46}/></div><div className="group-body"><div className="status active">{group.status}</div><h2>{group.name}</h2><p>Prof. {group.teacher.firstName} {group.teacher.lastName}</p><div className="group-meta"><span><Users size={16}/>{group._count?.enrollments ?? 0} estudiantes</span><span><Clock3 size={16}/>{group._count?.assignments ?? 0} tareas</span></div><button className="secondary-button">Ver grupo</button></div></article>)}</div>}
  </div>;
}
function Empty({ text }: { text: string }) { return <div className="empty"><div><Users/></div><h2>Todo listo para comenzar</h2><p>{text}</p></div>; }
