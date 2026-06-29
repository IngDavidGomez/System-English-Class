import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { RoleName, SubmissionStatus } from '@prisma/client';
import { AuthUser } from '../common/auth.types';
import { PrismaService } from '../database/prisma.service';
import { CreateAssignmentDto, CreateGradeDto, CreateMaterialDto, GradeSubmissionDto, SubmitAssignmentDto, UpdateSubmissionDto } from './learning.dto';

@Injectable()
export class LearningService {
  constructor(private readonly prisma: PrismaService) {}
  materials(groupId?: string) { return this.prisma.material.findMany({ where: groupId ? { groupId } : {}, include: { group: { select: { name: true } }, uploadedBy: { select: { firstName: true, lastName: true } } }, orderBy: { createdAt: 'desc' } }); }
  material(id: string) { return this.prisma.material.findUniqueOrThrow({ where: { id } }); }
  createMaterial(dto: CreateMaterialDto, user: AuthUser) { return this.prisma.material.create({ data: { ...dto, uploadedById: user.sub } }); }
  updateMaterial(id: string, dto: Partial<CreateMaterialDto>) { return this.prisma.material.update({ where: { id }, data: dto }); }
  deleteMaterial(id: string) { return this.prisma.material.delete({ where: { id } }); }

  assignments(user: AuthUser, groupId?: string) {
    const access = user.role === RoleName.ADMIN ? {} : user.role === RoleName.TEACHER ? { teacherId: user.sub } : { groups: { some: { group: { enrollments: { some: { studentId: user.sub } } } } } };
    return this.prisma.assignment.findMany({ where: { ...access, ...(groupId ? { groups: { some: { groupId } } } : {}) }, include: { groups: { include: { group: { select: { id: true, name: true } } } }, _count: { select: { submissions: true } } }, orderBy: { dueDate: 'asc' } });
  }
  assignment(id: string) { return this.prisma.assignment.findUniqueOrThrow({ where: { id }, include: { groups: { include: { group: true } } } }); }
  createAssignment(dto: CreateAssignmentDto, user: AuthUser) {
    const { groupIds, ...data } = dto;
    return this.prisma.assignment.create({ data: { ...data, dueDate: new Date(dto.dueDate), teacherId: user.sub, groups: { create: groupIds.map((groupId) => ({ groupId })) } }, include: { groups: true } });
  }
  updateAssignment(id: string, dto: Partial<CreateAssignmentDto>) {
    const { groupIds, dueDate, ...data } = dto;
    return this.prisma.assignment.update({ where: { id }, data: { ...data, dueDate: dueDate ? new Date(dueDate) : undefined, groups: groupIds ? { deleteMany: {}, create: groupIds.map((groupId) => ({ groupId })) } : undefined } });
  }
  deleteAssignment(id: string) { return this.prisma.assignment.delete({ where: { id } }); }

  async submit(assignmentId: string, dto: SubmitAssignmentDto, user: AuthUser) {
    const assignment = await this.prisma.assignment.findUniqueOrThrow({ where: { id: assignmentId } });
    const isLate = new Date() > assignment.dueDate;
    if (isLate && !assignment.allowLateSubmission) throw new BadRequestException('Late submissions are closed');
    return this.prisma.submission.upsert({ where: { assignmentId_studentId: { assignmentId, studentId: user.sub } },
      create: { assignmentId, studentId: user.sub, ...dto, submittedAt: new Date(), status: isLate ? SubmissionStatus.LATE : SubmissionStatus.SUBMITTED },
      update: { ...dto, submittedAt: new Date(), status: isLate ? SubmissionStatus.LATE : SubmissionStatus.SUBMITTED, score: null, feedback: null, reviewedAt: null },
    });
  }
  submissions(assignmentId: string) { return this.prisma.submission.findMany({ where: { assignmentId }, include: { student: { select: { id: true, firstName: true, lastName: true, email: true } } }, orderBy: { submittedAt: 'desc' } }); }
  submission(id: string) { return this.prisma.submission.findUniqueOrThrow({ where: { id }, include: { assignment: true, student: { select: { id: true, firstName: true, lastName: true } } } }); }
  updateSubmission(id: string, dto: UpdateSubmissionDto) { return this.prisma.submission.update({ where: { id }, data: dto }); }
  async gradeSubmission(id: string, dto: GradeSubmissionDto) {
    const submission = await this.prisma.submission.findUnique({ where: { id }, include: { assignment: true } });
    if (!submission) throw new NotFoundException();
    if (dto.score > Number(submission.assignment.maxScore)) throw new BadRequestException('Score exceeds maximum');
    return this.prisma.submission.update({ where: { id }, data: { ...dto, status: SubmissionStatus.GRADED, reviewedAt: new Date() } });
  }

  grades(studentId?: string, groupId?: string) { return this.prisma.grade.findMany({ where: { studentId, groupId }, include: { category: true, student: { select: { firstName: true, lastName: true } } }, orderBy: { createdAt: 'desc' } }); }
  createGrade(dto: CreateGradeDto) { return this.prisma.grade.create({ data: dto }); }
  updateGrade(id: string, dto: Partial<CreateGradeDto>) { return this.prisma.grade.update({ where: { id }, data: dto }); }
  deleteGrade(id: string) { return this.prisma.grade.delete({ where: { id } }); }
}
