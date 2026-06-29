import { useQuery } from '@tanstack/react-query';
import { FolderOpen, Plus, RefreshCw } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
export function ResourcePage({ title, endpoint, empty }: { title: string; endpoint: string; empty: string }) {
  const { user } = useAuth(); const { data = [], isLoading, refetch } = useQuery<Record<string, unknown>[]>({ queryKey: [endpoint], queryFn: async () => (await api.get(endpoint)).data });
  return <div className="page"><div className="page-heading action-heading"><div><span className="eyebrow">ENGLISH CLASS</span><h1>{title}</h1><p>Información actualizada de tu aula virtual.</p></div><div className="heading-actions"><button className="secondary-button icon-only" onClick={() => refetch()} title="Actualizar"><RefreshCw size={18}/></button>{user?.role.name !== 'STUDENT' && <button className="primary-button compact"><Plus size={18}/> Crear</button>}</div></div>
    <section className="table-panel resource-panel">{isLoading ? <div className="loading-block">Cargando información…</div> : data.length === 0 ? <div className="empty"><div><FolderOpen/></div><h2>Sin información</h2><p>{empty}</p></div> : <div className="data-table"><table><thead><tr>{Object.keys(data[0]).filter(key => !['id','updatedAt'].includes(key)).slice(0,6).map(key => <th key={key}>{label(key)}</th>)}</tr></thead><tbody>{data.map((row, index) => <tr key={String(row.id ?? index)}>{Object.entries(row).filter(([key]) => !['id','updatedAt'].includes(key)).slice(0,6).map(([key, value]) => <td key={key}>{renderValue(value)}</td>)}</tr>)}</tbody></table></div>}</section>
  </div>;
}
function label(value: string) { return value.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase()); }
function renderValue(value: unknown): string { if (value == null) return '—'; if (typeof value === 'object') return Array.isArray(value) ? `${value.length} elementos` : 'Ver detalle'; if (typeof value === 'boolean') return value ? 'Sí' : 'No'; if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value)) return new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)); return String(value); }
