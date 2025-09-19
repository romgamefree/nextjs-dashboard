import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function resetPassword() {
  const email = process.argv[2]?.toLowerCase();
  const password = process.argv[3];

  if (!email || !password) {
    console.error('Usage: pnpm reset-admin admin@example.com newpassword');
    process.exit(1);
  }

  try {
    const admin = await prisma.admin.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } }
    });
    if (!admin) {
      console.error('Admin not found');
      process.exit(1);
    }

    const hash = await bcrypt.hash(password, 12);
    await prisma.admin.update({
      where: { id: admin.id },
      data: { password: hash }
    });
    console.log('Password updated for', email);
  } catch (e) {
    console.error(e);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

resetPassword();
