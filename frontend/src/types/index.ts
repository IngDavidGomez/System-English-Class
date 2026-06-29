export type Role = 'ADMIN' | 'TEACHER' | 'STUDENT' | 'PARENT';
export interface User { id: string; firstName: string; lastName: string; email: string; role: { name: Role }; profileImage?: string; }
export interface Group { id: string; name: string; level: string; status: string; schedule: Record<string, unknown>; teacher: { firstName: string; lastName: string }; _count?: { enrollments: number; assignments: number }; }
export interface Assignment { id: string; title: string; description?: string; dueDate: string; maxScore: string; status: string; groups: { group: { id: string; name: string } }[]; _count: { submissions: number }; }
