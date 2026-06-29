import { PrismaClient, RoleName, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const roles = await Promise.all(Object.values(RoleName).map((name) =>
    prisma.role.upsert({ where: { name }, update: {}, create: { name } }),
  ));
  const adminRole = roles.find((role) => role.name === RoleName.ADMIN)!;
  const passwordHash = await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD ?? 'ChangeMe123!', 12);
  await prisma.user.upsert({
    where: { email: process.env.SEED_ADMIN_EMAIL ?? 'admin@example.com' },
    update: {},
    create: {
      firstName: 'System', lastName: 'Administrator',
      email: process.env.SEED_ADMIN_EMAIL ?? 'admin@example.com',
      passwordHash, roleId: adminRole.id, status: UserStatus.ACTIVE,
    },
  });
}

main().finally(() => prisma.$disconnect());
