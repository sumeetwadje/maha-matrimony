import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';

import { login } from '../services/auth.service.js';
import { sendOtp, verifyOtp } from '../services/otp.service.js';
import { prisma } from '../lib/prisma.js';
import { env } from '../config/env.js';

export const authRouter = Router();

authRouter.post('/otp/send', async (request, response, next) => {
  const schema = z.object({
    mobileNumber: z.string().regex(/^([6-9]\d{9})$/),
  });
  const parsed = schema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({
      error: { code: 'INVALID_REQUEST', message: 'Provide a valid mobile number.' },
    });
    return;
  }

  try {
    await sendOtp(parsed.data.mobileNumber);
    response.json({ expiresInSeconds: 600 });
  } catch (error) {
    next(error);
  }
});

authRouter.post('/otp/verify', async (request, response, next) => {
  const schema = z.object({
    mobileNumber: z.string().regex(/^([6-9]\d{9})$/),
    otp: z.string().regex(/^\d{6}$/),
  });
  const parsed = schema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({
      error: { code: 'INVALID_REQUEST', message: 'Provide a valid mobile number and OTP.' },
    });
    return;
  }

  try {
    const verified = await verifyOtp(
      parsed.data.mobileNumber,
      parsed.data.otp,
    );
    if (!verified) {
      response.status(401).json({
        error: { code: 'INVALID_OTP', message: 'The OTP is invalid or expired.' },
      });
      return;
    }
    response.json({ verified: true });
  } catch (error) {
    next(error);
  }
});

authRouter.post('/password/reset', async (request, response, next) => {
  const schema = z.object({
    mobileNumber: z.string().regex(/^([6-9]\d{9})$/),
    otp: z.string().regex(/^\d{6}$/),
    password: z
      .string()
      .min(8)
      .regex(/^(?=.*[A-Z])(?=.*\d).+$/),
  });
  const parsed = schema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({
      error: {
        code: 'INVALID_REQUEST',
        message: 'Provide a valid mobile number, OTP and password.',
      },
    });
    return;
  }

  try {
    const verified = await verifyOtp(
      parsed.data.mobileNumber,
      parsed.data.otp,
    );
    if (!verified) {
      response.status(401).json({
        error: { code: 'INVALID_OTP', message: 'The OTP is invalid or expired.' },
      });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { mobileNumber: parsed.data.mobileNumber },
    });
    if (!user) {
      response.status(404).json({
        error: { code: 'USER_NOT_FOUND', message: 'Account was not found.' },
      });
      return;
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: await bcrypt.hash(parsed.data.password, 12) },
    });

    response.json({ reset: true });
  } catch (error) {
    next(error);
  }
});

authRouter.post('/login', async (request, response, next) => {
  const schema = z.object({
    username: z.string().trim().min(1).optional(),
    mobileNumber: z.string().trim().min(1).optional(),
    password: z.string().min(6).optional(),
    otp: z.string().regex(/^\d{6}$/).optional(),
    accountType: z.enum(['member', 'admin']),
  }).refine(
    (value) =>
      (value.username !== undefined || value.mobileNumber !== undefined) &&
      (value.password !== undefined || value.otp !== undefined),
    { message: 'Provide a username and password or OTP.' },
  );
  const parsed = schema.safeParse(request.body);

  if (!parsed.success) {
    response.status(400).json({
      error: {
        code: 'INVALID_REQUEST',
        message: 'Provide a valid username, password and account type.',
        details: parsed.error.flatten(),
      },
    });
    return;
  }

  try {
    const username =
      parsed.data.username ?? parsed.data.mobileNumber!;
    if (parsed.data.otp !== undefined) {
      const verified = await verifyOtp(
        username,
        parsed.data.otp,
      );
      if (!verified) {
        response.status(401).json({
          error: { code: 'INVALID_OTP', message: 'The OTP is invalid or expired.' },
        });
        return;
      }
    }

    const result = await login({ ...parsed.data, username });
    if (!result) {
      response.status(401).json({
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'The mobile number or password is incorrect.',
        },
      });
      return;
    }

    response.json(result);
  } catch (error) {
    next(error);
  }
});

authRouter.post('/logout', async (request, response, next) => {
  const authorization = request.headers.authorization;
  if (!authorization?.startsWith('Bearer ')) {
    response.status(401).json({
      error: { code: 'UNAUTHORIZED', message: 'Authentication required.' },
    });
    return;
  }

  try {
    const token = authorization.slice('Bearer '.length);
    const payload = jwt.verify(token, env.JWT_SECRET) as {
      sub?: string;
    };
    if (!payload.sub) {
      response.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'Invalid token.' },
      });
      return;
    }

    await prisma.user.update({
      where: { id: payload.sub },
      data: { tokenVersion: { increment: 1 } },
    });
    response.json({ logout: true });
  } catch (error) {
    next(error);
  }
});
