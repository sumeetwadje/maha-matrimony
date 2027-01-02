import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';

import { prisma } from '../lib/prisma.js';
import { verifyOtp } from '../services/otp.service.js';
import { env } from '../config/env.js';

export const registrationRouter = Router();

function createProfileCode(profileId: string): string {
  return `VM-${profileId.replaceAll('-', '').slice(0, 10).toUpperCase()}`;
}

registrationRouter.get('/draft/:mobileNumber', async (request, response, next) => {
  const parsed = z.string().regex(/^([6-9]\d{9})$/).safeParse(request.params.mobileNumber);
  if (!parsed.success) {
    response.status(400).json({ error: { code: 'INVALID_REQUEST', message: 'Invalid mobile number.' } });
    return;
  }
  try {
    const draft = await prisma.registrationDraft.findUnique({
      where: { mobileNumber: parsed.data },
    });
    response.json(draft?.data ?? null);
  } catch (error) {
    next(error);
  }
});

registrationRouter.put('/draft/:mobileNumber', async (request, response, next) => {
  const parsedMobile = z.string().regex(/^([6-9]\d{9})$/).safeParse(request.params.mobileNumber);
  if (!parsedMobile.success) {
    response.status(400).json({ error: { code: 'INVALID_REQUEST', message: 'Invalid mobile number.' } });
    return;
  }
  try {
    await prisma.registrationDraft.upsert({
      where: { mobileNumber: parsedMobile.data },
      update: { data: request.body },
      create: { mobileNumber: parsedMobile.data, data: request.body },
    });
    response.json({ savedAt: new Date().toISOString() });
  } catch (error) {
    next(error);
  }
});

const draftSchema = z.object({
  currentStep: z.number(),
  language: z.enum(['en', 'mr']),
  account: z.object({
    mobileNumber: z.string().regex(/^([6-9]\d{9})$/),
    email: z.string().email().or(z.literal('')),
    otpVerified: z.literal(true),
    otp: z.string().regex(/^\d{6}$/),
    password: z.string().min(6),
    confirmPassword: z.string().min(6),
  }),
  profileType: z.enum(['self', 'parent', 'guardian', 'sibling']),
  basic: z.object({
    name: z.string().trim().min(1),
    gender: z.string().trim().min(1),
    dateOfBirth: z.string().min(1),
    heightCm: z.number().int().nullable(),
    maritalStatus: z.string().trim().min(1),
  }),
  community: z.object({
    communityId: z.string().trim().min(1),
    subCommunityId: z.string(),
    surname: z.string(),
    gotra: z.string(),
    kuldaivat: z.string(),
    kuli96: z.string(),
  }),
  location: z.object({
    currentCity: z.string().trim().min(1),
    state: z.string().trim().min(1),
    nativeVillage: z.string(),
    district: z.string(),
    taluka: z.string(),
  }),
  career: z.object({
    qualification: z.string().trim().min(1),
    occupation: z.string().trim().min(1),
    annualIncome: z.string(),
  }),
});

registrationRouter.post('/', async (request, response, next) => {
  const parsed = draftSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({
      error: {
        code: 'INVALID_REQUEST',
        message: 'Provide complete and valid registration details.',
        details: parsed.error.flatten(),
      },
    });
    return;
  }

  const draft = parsed.data;
  if (draft.account.password !== draft.account.confirmPassword) {
    response.status(400).json({
      error: {
        code: 'PASSWORD_MISMATCH',
        message: 'Passwords do not match.',
      },
    });
    return;
  }
  const profileType = draft.profileType.toUpperCase() as
    | 'SELF'
    | 'PARENT'
    | 'GUARDIAN'
    | 'SIBLING';
  const dateOfBirth = new Date(draft.basic.dateOfBirth);

  if (Number.isNaN(dateOfBirth.getTime())) {
    response.status(400).json({
      error: { code: 'INVALID_REQUEST', message: 'Invalid date of birth.' },
    });
    return;
  }

  try {
    const otpVerified = await verifyOtp(
      draft.account.mobileNumber,
      draft.account.otp,
    );
    if (!otpVerified) {
      response.status(401).json({
        error: { code: 'INVALID_OTP', message: 'The OTP is invalid or expired.' },
      });
      return;
    }

    const existing = await prisma.user.findUnique({
      where: { mobileNumber: draft.account.mobileNumber },
    });
    if (existing) {
      response.status(409).json({
        error: {
          code: 'MOBILE_ALREADY_REGISTERED',
          message: 'This mobile number is already registered.',
        },
      });
      return;
    }

    const result = await prisma.$transaction(async (transaction) => {
      const user = await transaction.user.create({
        data: {
          mobileNumber: draft.account.mobileNumber,
          email: draft.account.email || null,
          passwordHash: await bcrypt.hash(draft.account.password, 12),
        },
      });
      const profileId = randomUUID();
      const profile = await transaction.profile.create({
        data: {
          id: profileId,
          userId: user.id,
          profileCode: createProfileCode(profileId),
          profileType,
          name: draft.basic.name,
          gender: draft.basic.gender,
          dateOfBirth,
          heightCm: draft.basic.heightCm,
          maritalStatus: draft.basic.maritalStatus,
          communityId: draft.community.communityId,
          subCommunityId: draft.community.subCommunityId || null,
          surname: draft.community.surname || null,
          gotra: draft.community.gotra || null,
          kuldaivat: draft.community.kuldaivat || null,
          kuli96: draft.community.kuli96 || null,
          currentCity: draft.location.currentCity,
          state: draft.location.state,
          nativeVillage: draft.location.nativeVillage || null,
          district: draft.location.district || null,
          taluka: draft.location.taluka || null,
          qualification: draft.career.qualification,
          occupation: draft.career.occupation,
          annualIncome: draft.career.annualIncome || null,
        },
      });
      return { profile, user };
    });

    const accessToken = jwt.sign(
      { sub: result.user.id, role: 'member', tokenVersion: result.user.tokenVersion },
      env.JWT_SECRET,
      { expiresIn: '7d' },
    );
    response.status(201).json({
      registrationId: result.profile.id,
      accessToken,
      memberId: result.user.id,
      role: 'member',
    });
  } catch (error) {
    next(error);
  }
});
