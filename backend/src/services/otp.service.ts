import bcrypt from 'bcryptjs';

import { prisma } from '../lib/prisma.js';

const DEMO_OTP = '123456';
const OTP_LIFETIME_MS = 10 * 60 * 1000;

export async function sendOtp(mobileNumber: string): Promise<void> {
  await prisma.otpVerification.updateMany({
    where: {
      mobileNumber,
      consumedAt: null,
      expiresAt: { gt: new Date() },
    },
    data: { consumedAt: new Date() },
  });

  await prisma.otpVerification.create({
    data: {
      mobileNumber,
      codeHash: await bcrypt.hash(DEMO_OTP, 12),
      expiresAt: new Date(Date.now() + OTP_LIFETIME_MS),
    },
  });
}

export async function verifyOtp(
  mobileNumber: string,
  code: string,
): Promise<boolean> {
  const verification = await prisma.otpVerification.findFirst({
    where: {
      mobileNumber,
      consumedAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: 'desc' },
  });

  if (!verification || verification.attempts >= 5) {
    return false;
  }

  if (!(await bcrypt.compare(code, verification.codeHash))) {
    await prisma.otpVerification.update({
      where: { id: verification.id },
      data: { attempts: { increment: 1 } },
    });
    return false;
  }

  return true;
}
