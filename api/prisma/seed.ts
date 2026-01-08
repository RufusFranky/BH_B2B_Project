import 'dotenv/config';
import { PrismaClient, Role, AccountStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const pw = process.env.ADMIN_PASSWORD;

  if (!email || !pw) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set');
  }

  const existing = await prisma.user.findUnique({ where: { email } });

  const passwordHash = await bcrypt.hash(pw, 12);

  if (existing) {
    if (existing.role !== Role.ADMIN) {
      throw new Error(`User ${email} exists but is not ADMIN`);
    }
    await prisma.user.update({
      where: { email },
      data: {
        firstName: existing.firstName || 'Admin',
        lastName: existing.lastName || 'User',
        passwordHash,
        status: AccountStatus.ACTIVE,
        forcePasswordChange: false
      }
    });
    return;
  }

  await prisma.user.create({
    data: {
      role: Role.ADMIN,
      email,
      firstName: 'Admin',
      lastName: 'User',
      status: AccountStatus.ACTIVE,
      passwordHash,
      forcePasswordChange: false
    }
  });
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
