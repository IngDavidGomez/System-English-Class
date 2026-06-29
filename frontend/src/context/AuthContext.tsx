import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '../services/api';
import type { User } from '../types';
interface AuthValue { user: User | null; loading: boolean; login(email: string, password: string): Promise<void>; logout(): Promise<void>; }
const AuthContext = createContext<AuthValue | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null); const [loading, setLoading] = useState(true);
  useEffect(() => { if (!localStorage.getItem('accessToken')) { setLoading(false); return; } api.get('/auth/profile').then(({ data }) => setUser(data)).finally(() => setLoading(false)); }, []);
  async function login(email: string, password: string) { const { data } = await api.post('/auth/login', { email, password }); localStorage.setItem('accessToken', data.accessToken); localStorage.setItem('refreshToken', data.refreshToken); setUser((await api.get('/auth/profile')).data); }
  async function logout() { try { await api.post('/auth/logout'); } finally { localStorage.removeItem('accessToken'); localStorage.removeItem('refreshToken'); setUser(null); } }
  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => { const value = useContext(AuthContext); if (!value) throw new Error('AuthProvider missing'); return value; };
