import { Router } from 'express';
import { z } from 'zod';

import { prisma } from '../lib/prisma.js';

export const profileRouter = Router();

profileRouter.get('/by-user/:userId', async (request, response, next) => {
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

profileRouter.get('/:id', async (request, response, next) => {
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
