import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MeetingType, Prisma, RoleName } from '@prisma/client';
import { randomUUID } from 'crypto';
import { AuthUser } from '../common/auth.types';
import { PrismaService } from '../database/prisma.service';
import { CreateEventDto, CreateMeetingDto, TakeAttendanceDto, UpdateMeetingDto } from './operations.dto';

@Injectable()
export class OperationsService {
  constructor(private readonly prisma: PrismaService, private readonly config: ConfigService) {}
  async takeAttendance(dto: TakeAttendanceDto, user: AuthUser) {
    return this.prisma.$transaction(async (tx) => {
      const session = await tx.attendanceSession.upsert({ where: { groupId_classDate: { groupId: dto.groupId, classDate: new Date(dto.classDate) } }, update: { topic: dto.topic }, create: { groupId: dto.groupId, classDate: new Date(dto.classDate), topic: dto.topic } });
      await Promise.all(dto.records.map((record) => tx.attendance.upsert({ where: { sessionId_studentId: { sessionId: session.id, studentId: record.studentId } }, update: { ...record, registeredById: user.sub }, create: { ...record, sessionId: session.id, registeredById: user.sub } })));
      return tx.attendanceSession.findUnique({ where: { id: session.id }, include: { records: true } });
    });
  }
  attendance(groupId?: string, studentId?: string) { return this.prisma.attendance.findMany({ where: { studentId, session: groupId ? { groupId } : undefined }, include: { session: true, student: { select: { firstName: true, lastName: true } } }, orderBy: { session: { classDate: 'desc' } } }); }

  async createMeeting(dto: CreateMeetingDto, user: AuthUser) {
    if (dto.meetingType === MeetingType.GROUP && !dto.groupId) throw new BadRequestException('groupId is required');
    if (dto.meetingType === MeetingType.INDIVIDUAL && !dto.studentId) throw new BadRequestException('studentId is required');
    const roomName = `english-class-${randomUUID()}`;
    const domain = this.config.get('JITSI_DOMAIN', 'meet.jit.si');
    return this.prisma.meeting.create({ data: { ...dto, teacherId: user.sub, scheduledAt: new Date(dto.scheduledAt), roomName, meetingUrl: `https://${domain}/${roomName}` } });
  }
  meetings(user: AuthUser) {
    const where: Prisma.MeetingWhereInput = user.role === RoleName.ADMIN ? {} : user.role === RoleName.TEACHER ? { teacherId: user.sub } : { OR: [{ studentId: user.sub }, { group: { enrollments: { some: { studentId: user.sub } } } }] };
    return this.prisma.meeting.findMany({ where, include: { group: { select: { name: true } }, student: { select: { firstName: true, lastName: true } } }, orderBy: { scheduledAt: 'asc' } });
  }
  meeting(id: string) { return this.prisma.meeting.findUniqueOrThrow({ where: { id } }); }
  updateMeeting(id: string, dto: UpdateMeetingDto) { return this.prisma.meeting.update({ where: { id }, data: { ...dto, scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : undefined } }); }
  deleteMeeting(id: string) { return this.prisma.meeting.delete({ where: { id } }); }

  events(user: AuthUser, from?: string, to?: string) { return this.prisma.calendarEvent.findMany({ where: { AND: [from ? { startDate: { gte: new Date(from) } } : {}, to ? { startDate: { lte: new Date(to) } } : {}, { OR: [{ userId: user.sub }, { userId: null }, { group: { enrollments: { some: { studentId: user.sub } } } }, { group: { teacherId: user.sub } }] }] }, orderBy: { startDate: 'asc' } }); }
  createEvent(dto: CreateEventDto) { return this.prisma.calendarEvent.create({ data: { ...dto, startDate: new Date(dto.startDate), endDate: dto.endDate ? new Date(dto.endDate) : undefined } }); }
  notifications(userId: string) { return this.prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 100 }); }
  markRead(id: string, userId: string) { return this.prisma.notification.updateMany({ where: { id, userId }, data: { isRead: true } }); }
  markAllRead(userId: string) { return this.prisma.notification.updateMany({ where: { userId, isRead: false }, data: { isRead: true } }); }

  async dashboard(user: AuthUser) {
    if (user.role === RoleName.STUDENT) {
      const [groups, pending, unread, meetings] = await Promise.all([
        this.prisma.enrollment.count({ where: { studentId: user.sub, status: 'ACTIVE' } }),
        this.prisma.assignment.count({ where: { status: 'PUBLISHED', groups: { some: { group: { enrollments: { some: { studentId: user.sub } } } } }, submissions: { none: { studentId: user.sub, status: { in: ['SUBMITTED', 'LATE', 'GRADED'] } } } } }),
        this.prisma.notification.count({ where: { userId: user.sub, isRead: false } }),
        this.prisma.meeting.count({ where: { scheduledAt: { gte: new Date() }, OR: [{ studentId: user.sub }, { group: { enrollments: { some: { studentId: user.sub } } } }] } }),
      ]); return { groups, pendingAssignments: pending, unreadNotifications: unread, upcomingMeetings: meetings };
    }
    const scope = user.role === RoleName.TEACHER ? { teacherId: user.sub } : {};
    const [groups, students, assignments, meetings] = await Promise.all([
      this.prisma.group.count({ where: scope }), this.prisma.enrollment.count({ where: { group: scope, status: 'ACTIVE' } }),
      this.prisma.assignment.count({ where: user.role === RoleName.TEACHER ? { teacherId: user.sub } : {} }),
      this.prisma.meeting.count({ where: { ...(user.role === RoleName.TEACHER ? { teacherId: user.sub } : {}), scheduledAt: { gte: new Date() } } }),
    ]); return { groups, students, assignments, upcomingMeetings: meetings };
  }

  async studentProgress(studentId: string) {
    const [grades, attendance, submissions] = await Promise.all([
      this.prisma.grade.findMany({ where: { studentId }, select: { score: true, maxScore: true } }),
      this.prisma.attendance.groupBy({ by: ['status'], where: { studentId }, _count: true }),
      this.prisma.submission.groupBy({ by: ['status'], where: { studentId }, _count: true }),
    ]);
    const gradePercent = grades.length ? grades.reduce((sum, g) => sum + Number(g.score) / Number(g.maxScore) * 100, 0) / grades.length : null;
    return { studentId, gradePercent, attendance, submissions };
  }
}
