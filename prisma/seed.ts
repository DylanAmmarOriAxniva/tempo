import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  const user = await prisma.user.upsert({
    where: { email: 'demo@tempo.app' },
    update: {},
    create: {
      email: 'demo@tempo.app',
      name: 'Demo Mahasiswa',
      onboardingDone: true,
      sleepStart: '22:30',
      sleepEnd: '06:30',
      socialPreference: 3,
      goals: ['IPK 3.5', 'Aktif UKM', 'Work-life balance'],
      activityTypes: ['ACADEMIC', 'EXTRACURRICULAR', 'SOCIAL', 'REST'],
    },
  });

  await prisma.subscription.upsert({
    where: { userId: user.id },
    update: {},
    create: { userId: user.id, tier: 'PREMIUM' },
  });

  const now = new Date();
  const today9am = new Date(now);
  today9am.setHours(9, 0, 0, 0);
  const today11am = new Date(now);
  today11am.setHours(11, 0, 0, 0);
  const today14pm = new Date(now);
  today14pm.setHours(14, 0, 0, 0);
  const today16pm = new Date(now);
  today16pm.setHours(16, 0, 0, 0);

  await prisma.activity.createMany({
    data: [
      {
        userId: user.id,
        title: 'Kuliah Algoritma',
        category: 'ACADEMIC',
        startTime: today9am,
        endTime: today11am,
        isLocked: true,
        priorityLevel: 5,
        location: 'Ruang A101',
      },
      {
        userId: user.id,
        title: 'Rapat UKM Musik',
        category: 'EXTRACURRICULAR',
        startTime: today14pm,
        endTime: today16pm,
        isLocked: false,
        priorityLevel: 3,
      },
    ],
    skipDuplicates: true,
  });

  console.log('✅ Seed complete!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
