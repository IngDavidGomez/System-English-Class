import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, RoleName } from '@prisma/client';
import { AuthUser } from '../common/auth.types';
import { PrismaService } from '../database/prisma.service';
import { AddStudentsDto, CreateGroupDto, UpdateGroupDto } from './groups.dto';

@Injectable()
export class GroupsService {
  constructor(private readonly prisma: PrismaService) {}
  list(user: AuthUser) {
    const where = user.role === RoleName.ADMIN ? {} : user.role === RoleName.TEACHER ? { teacherId: user.sub } : { enrollments: { some: { studentId: user.sub, status: 'ACTIVE' as const } } };
    return this.prisma.group.findMany({ where, include: { teacher: { select: { id: true, firstName: true, lastName: true } }, _count: { select: { enrollments: true, assignments: true } } }, orderBy: { name: 'asc' } });
  }
  async get(id: string, user: AuthUser) {
    const group = await this.prisma.group.findUnique({ where: { id }, include: { teacher: { select: { id: true, firstName: true, lastName: true } }, enrollments: { include: { student: { select: { id: true, firstName: true, lastName: true, email: true } } } } } });
    if (!group) throw new NotFoundException();
    if (user.role !== RoleName.ADMIN && group.teacherId !== user.sub && !group.enrollments.some((e) => e.studentId === user.sub)) throw new ForbiddenException();
    return group;
  }
  create(dto: CreateGroupDto) { return this.prisma.group.create({ data: { name: dto.name, level: dto.level, description: dto.description, schedule: dto.schedule as Prisma.InputJsonValue, teacherId: dto.teacherId, startDate: new Date(dto.startDate), endDate: dto.endDate ? new Date(dto.endDate) : undefined } }); }
  update(id: string, dto: UpdateGroupDto) { return this.prisma.group.update({ where: { id }, data: { name: dto.name, level: dto.level, description: dto.description, schedule: dto.schedule as Prisma.InputJsonValue | undefined, teacherId: dto.teacherId, status: dto.status, startDate: dto.startDate ? new Date(dto.startDate) : undefined, endDate: dto.endDate ? new Date(dto.endDate) : undefined } }); }
  remove(id: string) { return this.prisma.group.update({ where: { id }, data: { status: 'INACTIVE' } }); }
  addStudents(groupId: string, dto: AddStudentsDto) { return this.prisma.enrollment.createMany({ data: dto.studentIds.map((studentId) => ({ groupId, studentId })), skipDuplicates: true }); }
  removeStudent(groupId: string, studentId: string) { return this.prisma.enrollment.delete({ where: { groupId_studentId: { groupId, studentId } } }); }
  students(groupId: string) { return this.prisma.enrollment.findMany({ where: { groupId }, include: { student: { select: { id: true, firstName: true, lastName: true, email: true, status: true } } } }); }
}
