/**
 * Removes accounts created by the sprint-1 auth verification, then reports row
 * counts. Safe to run repeatedly; only touches emails beginning "check.".
 */
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const removed = await prisma.user.deleteMany({
  where: { email: { startsWith: 'check.' } },
});
console.log('removed test accounts:', removed.count);

console.log({
  users: await prisma.user.count(),
  counselors: await prisma.counselorProfile.count(),
  slots: await prisma.slot.count(),
  bookings: await prisma.booking.count(),
});

await prisma.$disconnect();
