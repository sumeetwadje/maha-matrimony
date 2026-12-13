import bcrypt from 'bcryptjs';

import { env } from '../src/config/env.js';
import { prisma } from '../src/lib/prisma.js';

async function main(): Promise<void> {
  const adminPasswordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 12);
  const memberPasswordHash = await bcrypt.hash(
    env.DEMO_MEMBER_PASSWORD,
    12,
  );

  await prisma.user.upsert({
    where: { mobileNumber: env.ADMIN_MOBILE },
    update: {
      email: env.ADMIN_EMAIL,
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
    },
    create: {
      mobileNumber: env.ADMIN_MOBILE,
      email: env.ADMIN_EMAIL,
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
    },
  });

  await prisma.user.upsert({
    where: { mobileNumber: env.DEMO_MEMBER_MOBILE },
    update: {
      passwordHash: memberPasswordHash,
      role: 'MEMBER',
    },
    create: {
      mobileNumber: env.DEMO_MEMBER_MOBILE,
      passwordHash: memberPasswordHash,
      role: 'MEMBER',
    },
  });

  const communities = [
    {
      code: '96-KULI-MARATHA',
      name: '96 Kuli Maratha',
      nameMarathi: '९६ कुळी मराठा',
    },
    {
      code: 'MARATHA',
      name: 'Maratha',
      nameMarathi: 'मराठा',
    },
    {
      code: 'KUNBI-MARATHA',
      name: 'Kunbi Maratha',
      nameMarathi: 'कुणबी मराठा',
    },
  ];

  for (const community of communities) {
    await prisma.community.upsert({
      where: { code: community.code },
      update: community,
      create: community,
    });
  }

  console.log('Database seed completed.');
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
