import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { RoleName, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'crypto';
import { PrismaService } from '../database/prisma.service';
import { ForgotPasswordDto, LoginDto, RegisterDto, ResetPasswordDto } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService, private readonly config: ConfigService) {}

  async register(dto: RegisterDto) {
    const role = await this.prisma.role.findUnique({ where: { name: RoleName.STUDENT } });
    if (!role) throw new BadRequestException('Database is not seeded');
    const user = await this.prisma.user.create({ data: {
      firstName: dto.firstName, lastName: dto.lastName, email: dto.email.toLowerCase(),
      passwordHash: await bcrypt.hash(dto.password, 12), roleId: role.id,
    }}).catch(() => { throw new BadRequestException('Email already registered'); });
    return this.issueTokens(user.id, user.email, role.name);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() }, include: { role: true } });
    if (!user || user.status !== UserStatus.ACTIVE || !(await bcrypt.compare(dto.password, user.passwordHash)))
      throw new UnauthorizedException('Invalid credentials');
    return this.issueTokens(user.id, user.email, user.role.name);
  }

  async refresh(token: string) {
    try {
      const payload = await this.jwt.verifyAsync<{ sub: string; email: string; role: RoleName }>(token, { secret: this.config.getOrThrow('JWT_REFRESH_SECRET') });
      const user = await this.prisma.user.findUnique({ where: { id: payload.sub }, include: { role: true } });
      if (!user?.refreshTokenHash || !(await bcrypt.compare(token, user.refreshTokenHash))) throw new Error();
      return this.issueTokens(user.id, user.email, user.role.name);
    } catch { throw new UnauthorizedException('Invalid refresh token'); }
  }

  async logout(userId: string) {
    await this.prisma.user.update({ where: { id: userId }, data: { refreshTokenHash: null } });
    return { success: true };
  }

  async profile(userId: string) {
    return this.prisma.user.findUniqueOrThrow({ where: { id: userId }, select: {
      id: true, firstName: true, lastName: true, email: true, phone: true, profileImage: true, status: true, role: { select: { name: true } }, createdAt: true,
    }});
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() } });
    if (user) {
      const token = randomBytes(32).toString('hex');
      await this.prisma.user.update({ where: { id: user.id }, data: {
        resetTokenHash: createHash('sha256').update(token).digest('hex'), resetTokenExpires: new Date(Date.now() + 30 * 60_000),
      }});
      // Connect a mail provider and send `${FRONTEND_URL}/reset-password?token=${token}` here.
      if (this.config.get('NODE_ENV') !== 'production') return { accepted: true, developmentToken: token };
    }
    return { accepted: true };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const resetTokenHash = createHash('sha256').update(dto.token).digest('hex');
    const user = await this.prisma.user.findFirst({ where: { resetTokenHash, resetTokenExpires: { gt: new Date() } } });
    if (!user) throw new BadRequestException('Token is invalid or expired');
    await this.prisma.user.update({ where: { id: user.id }, data: {
      passwordHash: await bcrypt.hash(dto.password, 12), resetTokenHash: null, resetTokenExpires: null, refreshTokenHash: null,
    }});
    return { success: true };
  }

  private async issueTokens(sub: string, email: string, role: RoleName) {
    const accessTtl = (this.config.get<string>('JWT_ACCESS_TTL') ?? '15m') as JwtSignOptions['expiresIn'];
    const accessToken = await this.jwt.signAsync({ sub, email, role }, { secret: this.config.getOrThrow('JWT_ACCESS_SECRET'), expiresIn: accessTtl });
    const refreshToken = await this.jwt.signAsync({ sub, email, role }, { secret: this.config.getOrThrow('JWT_REFRESH_SECRET'), expiresIn: `${this.config.get('JWT_REFRESH_TTL_DAYS', 7)}d` as never });
    await this.prisma.user.update({ where: { id: sub }, data: { refreshTokenHash: await bcrypt.hash(refreshToken, 10) } });
    return { accessToken, refreshToken };
  }
}
