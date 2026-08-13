/**
 * Seed: the first admin, three counselors, and two weeks of open slots.
 *
 * Idempotent — safe to run repeatedly. The first admin comes from environment
 * variables rather than a bootstrap HTTP route, which would be a permanent
 * open door. See ticket 02.
 *
 * The counselors are fictional (wayfinder G14). Their bios are written to be
 * choosable-between, because browsing only works if profiles say something —
 * see ticket 07. No photos: pictures of fictional counselors are their own
 * small problem, and a monogram avatar is the honest placeholder.
 */
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const ROUNDS = 12;

const COUNSELORS = [
  {
    email: 'u.mukamana@alueducation.com',
    fullName: 'Uwase Mukamana',
    bio: 'I work mostly with students who are carrying more than they let on — exam pressure, family expectations, the feeling that everyone else has it figured out. I am not going to rush you to a conclusion.',
    specialisms: 'Anxiety,Academic pressure,Adjusting to university',
    defaultMode: 'IN_PERSON' as const,
    defaultLocation: 'Wellness Room C2',
  },
  {
    email: 'j.nkurunziza@alueducation.com',
    fullName: 'Jean de Dieu Nkurunziza',
    bio: 'Fifteen years in student counselling, eight of them in Kigali. I am comfortable talking about money, family obligation and the guilt that comes with studying far from home — the things people often think are not worth a session.',
    specialisms: 'Money worries,Family,Low mood',
    defaultMode: 'IN_PERSON' as const,
    defaultLocation: 'Wellness Room C1',
  },
  {
    email: 'a.diallo@alueducation.com',
    fullName: 'Aminata Diallo',
    bio: 'I see a lot of first-years and a lot of final-years — the two points where everything feels like it is changing at once. Sessions with me can be on video if getting to campus is the hard part.',
    specialisms: 'Relationships,Transitions,Anxiety',
    defaultMode: 'VIDEO' as const,
    defaultLocation: null,
  },
];

/** Weekday slots at 09:00, 11:00 and 14:00 Kigali time (UTC+2) for two weeks. */
function upcomingSlotTimes(): Date[] {
  const times: Date[] = [];
  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);

  for (let day = 1; day <= 14; day++) {
    const date = new Date(startOfDay);
    date.setUTCDate(date.getUTCDate() + day);
    const weekday = date.getUTCDay();
    if (weekday === 0 || weekday === 6) continue; // no weekend sessions

    for (const kigaliHour of [9, 11, 14]) {
      const slot = new Date(date);
      slot.setUTCHours(kigaliHour - 2, 0, 0, 0); // Kigali is UTC+2, no DST
      times.push(slot);
    }
  }
  return times;
}

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD before seeding. See .env.example.');
  }

  const admin = await prisma.user.upsert({
    where: { email: adminEmail.toLowerCase() },
    update: {},
    create: {
      email: adminEmail.toLowerCase(),
      fullName: 'MindEase Administrator',
      passwordHash: await bcrypt.hash(adminPassword, ROUNDS),
      role: 'ADMIN',
      mustChangePassword: true,
    },
  });
  console.log(`admin: ${admin.email}`);

  const slotTimes = upcomingSlotTimes();

  for (const [index, c] of COUNSELORS.entries()) {
    const user = await prisma.user.upsert({
      where: { email: c.email },
      update: {},
      create: {
        email: c.email,
        fullName: c.fullName,
        passwordHash: await bcrypt.hash('seeded-counselor-change-me', ROUNDS),
        role: 'COUNSELOR',
        mustChangePassword: true,
      },
    });

    const profile = await prisma.counselorProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        bio: c.bio,
        specialisms: c.specialisms,
        defaultMode: c.defaultMode,
        defaultLocation: c.defaultLocation,
        // Seeded counselors are pre-verified so the demo has bookable time.
        // A real counselor stays unverified until an admin confirms credentials.
        verifiedAt: new Date(),
      },
    });

    // Stagger so the three do not offer identical times — otherwise every
    // student sees the same grid three times and browsing means nothing.
    const mine = slotTimes.filter((_, i) => i % COUNSELORS.length === index);

    await prisma.slot.createMany({
      data: mine.map((startsAt) => ({ counselorId: profile.id, startsAt })),
      skipDuplicates: true,
    });

    console.log(`counselor: ${c.fullName} — ${mine.length} slots`);
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
