import { Router } from 'express';
import { z } from 'zod';

import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.middleware.js';

export const profileRouter = Router();

profileRouter.get('/by-user/:userId', requireAuth, async (request, response, next) => {
  const parsed = z.string().uuid().safeParse(request.params.userId);
  if (!parsed.success) {
    response.status(400).json({
      error: { code: 'INVALID_REQUEST', message: 'Invalid user ID.' },
    });
    return;
  }

  try {
    const profile = await prisma.profile.findUnique({
      where: { userId: parsed.data },
    });
    if (!profile) {
      response.status(404).json({
        error: { code: 'PROFILE_NOT_FOUND', message: 'Profile was not found.' },
      });
      return;
    }
    response.json(profile);
  } catch (error) {
    next(error);
  }
});

profileRouter.get('/:id', requireAuth, async (request, response, next) => {
  const parsed = z.string().uuid().safeParse(request.params.id);
  if (!parsed.success) {
    response.status(400).json({
      error: { code: 'INVALID_REQUEST', message: 'Invalid profile ID.' },
    });
    return;
  }

  try {
    const profile = await prisma.profile.findUnique({
      where: { id: parsed.data },
      include: {
        user: {
          select: {
            mobileNumber: true,
            email: true,
            createdAt: true,
          },
        },
      },
    });
    if (!profile) {
      response.status(404).json({
        error: { code: 'PROFILE_NOT_FOUND', message: 'Profile was not found.' },
      });
      return;
    }
    response.json(profile);
  } catch (error) {
    next(error);
  }
});

profileRouter.patch('/:id', requireAuth, async (request, response, next) => {
  const parsed = z.string().uuid().safeParse(request.params.id);
  if (!parsed.success) {
    response.status(400).json({
      error: { code: 'INVALID_REQUEST', message: 'Invalid profile ID.' },
    });
    return;
  }

  const schema = z.object({
    name: z.string().trim().min(1).optional(),
    gender: z.string().trim().min(1).optional(),
    dateOfBirth: z.string().min(1).optional(),
    heightCm: z.number().int().min(120).max(230).nullable().optional(),
    maritalStatus: z.string().trim().min(1).optional(),
    communityId: z.string().trim().min(1).optional(),
    subCommunityId: z.string().nullable().optional(),
    surname: z.string().nullable().optional(),
    gotra: z.string().nullable().optional(),
    kuldaivat: z.string().nullable().optional(),
    kuli96: z.string().nullable().optional(),
    currentCity: z.string().trim().min(1).optional(),
    state: z.string().trim().min(1).optional(),
    nativeVillage: z.string().nullable().optional(),
    district: z.string().nullable().optional(),
    taluka: z.string().nullable().optional(),
    qualification: z.string().trim().min(1).optional(),
    occupation: z.string().trim().min(1).optional(),
    annualIncome: z.string().nullable().optional(),
    email: z.string().email().nullable().optional(),
  });
  const result = schema.safeParse(request.body);
  if (!result.success) {
    response.status(400).json({
      error: {
        code: 'INVALID_REQUEST',
        message: 'Invalid profile update.',
        details: result.error.flatten(),
      },
    });
    return;
  }

  try {
    const { email, ...profileData } = result.data;
    const profile = await prisma.profile.update({
      where: { id: parsed.data },
      data: {
        ...profileData,
        dateOfBirth: profileData.dateOfBirth
          ? new Date(profileData.dateOfBirth)
          : undefined,
      },
    });
    if (email !== undefined) {
      await prisma.user.update({
        where: { id: profile.userId },
        data: { email },
      });
    }
    response.json(profile);
  } catch (error) {
    next(error);
  }
});
