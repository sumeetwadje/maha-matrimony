import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';

export interface LoginInput {
  username: string;
  password?: string;
  otp?: string;
  accountType: 'member' | 'admin';
}

export interface LoginResult {
  accessToken: string;
  memberId: string;
  role: 'member' | 'admin';
}

export async function login(input: LoginInput): Promise<LoginResult | null> {
  const expectedRole = input.accountType === 'admin' ? 'ADMIN' : 'MEMBER';
  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { mobileNumber: input.username },
        { email: input.username },
      ],
    },
  });

  if (!user || user.role !== expectedRole) {
    return null;
  }

  if (input.otp !== undefined) {
    if (input.accountType !== 'member') {
      return null;
    }
  } else if (
    !input.password ||
    !user.passwordHash ||
    !(await bcrypt.compare(input.password, user.passwordHash))
  ) {
    return null;
  }

  const role = user.role === 'ADMIN' ? 'admin' : 'member';
  const accessToken = jwt.sign(
    { sub: user.id, role, tokenVersion: user.tokenVersion },
    env.JWT_SECRET,
    { expiresIn: '7d' },
  );

  return {
    accessToken,
    memberId: user.id,
    role,
  };
}
