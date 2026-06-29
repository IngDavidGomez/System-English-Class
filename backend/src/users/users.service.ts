import { Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../database/prisma.service';
import { CreateUserDto, UpdateStatusDto, UpdateUserDto } from './users.dto';

const safeSelect = { id: true, firstName: true, lastName: true, email: true, phone: true, profileImage: true, status: true, role: { select: { name: true } }, createdAt: true } as const;
@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}
  list(search?: string) { return this.prisma.user.findMany({ where: search ? { OR: [
    { firstName: { contains: search, mode: 'insensitive' } }, { lastName: { contains: search, mode: 'insensitive' } }, { email: { contains: search, mode: 'insensitive' } },
  ] } : {}, select: safeSelect, orderBy: { createdAt: 'desc' } }); }
  async get(id: string) { const user = await this.prisma.user.findUnique({ where: { id }, select: safeSelect }); if (!user) throw new NotFoundException(); return user; }
  async create(dto: CreateUserDto) {
    const role = await this.prisma.role.findUniqueOrThrow({ where: { name: dto.role } });
    return this.prisma.user.create({ data: { firstName: dto.firstName, lastName: dto.lastName, email: dto.email.toLowerCase(), phone: dto.phone, passwordHash: await bcrypt.hash(dto.password, 12), roleId: role.id }, select: safeSelect });
  }
  update(id: string, dto: UpdateUserDto) { return this.prisma.user.update({ where: { id }, data: dto, select: safeSelect }); }
  status(id: string, dto: UpdateStatusDto) { return this.prisma.user.update({ where: { id }, data: dto, select: safeSelect }); }
  remove(id: string) { return this.prisma.user.update({ where: { id }, data: { status: 'INACTIVE' }, select: safeSelect }); }
}
