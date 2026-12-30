import { Router } from 'express';
import { z } from 'zod';

import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.middleware.js';

export const memberActionsRouter = Router();

const actionSchema = z.object({
  targetProfileId: z.string().uuid(),
  type: z.enum(['interest', 'shortlist', 'report', 'block']),
});

memberActionsRouter.post('/', requireAuth, async (request, response, next) => {
  const parsed = actionSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({
      error: {
        code: 'INVALID_REQUEST',
        message: 'Invalid profile action.',
        details: parsed.error.flatten(),
      },
    });
    return;
  }

  try {
    const actor = await prisma.profile.findUnique({
      where: { userId: request.auth!.userId },
      select: { id: true },
    });
    if (!actor) {
      response.status(404).json({
        error: { code: 'PROFILE_NOT_FOUND', message: 'Your profile was not found.' },
      });
      return;
    }
    if (actor.id === parsed.data.targetProfileId) {
      response.status(400).json({
        error: { code: 'INVALID_ACTION', message: 'You cannot act on your own profile.' },
      });
      return;
    }

    const target = await prisma.profile.findUnique({
      where: { id: parsed.data.targetProfileId },
      select: { id: true },
    });
    if (!target) {
      response.status(404).json({
        error: { code: 'TARGET_PROFILE_NOT_FOUND', message: 'Target profile was not found.' },
      });
      return;
    }

    const action = await prisma.profileAction.upsert({
      where: {
        actorId_targetId_type: {
          actorId: actor.id,
          targetId: parsed.data.targetProfileId,
          type: parsed.data.type,
        },
      },
      update: {},
      create: {
        actorId: actor.id,
        targetId: parsed.data.targetProfileId,
        type: parsed.data.type,
      },
    });
    response.status(201).json(action);
  } catch (error) {
    next(error);
  }
});

memberActionsRouter.delete('/:targetProfileId/:type', requireAuth, async (request, response, next) => {
  const parsed = z.object({
    targetProfileId: z.string().uuid(),
    type: z.enum(['interest', 'shortlist', 'report', 'block']),
  }).safeParse(request.params);
  if (!parsed.success) {
    response.status(400).json({
      error: { code: 'INVALID_REQUEST', message: 'Invalid profile action.' },
    });
    return;
  }

  try {
    const actor = await prisma.profile.findUnique({
      where: { userId: request.auth!.userId },
      select: { id: true },
    });
    if (!actor) {
      response.status(404).json({
        error: { code: 'PROFILE_NOT_FOUND', message: 'Your profile was not found.' },
      });
      return;
    }
    await prisma.profileAction.deleteMany({
      where: {
        actorId: actor.id,
        targetId: parsed.data.targetProfileId,
        type: parsed.data.type,
      },
    });
    response.json({ removed: true });
  } catch (error) {
    next(error);
  }
});

memberActionsRouter.get('/state', requireAuth, async (request, response, next) => {
  try {
    const actor = await prisma.profile.findUnique({
      where: { userId: request.auth!.userId },
      select: { id: true },
    });
    if (!actor) {
      response.json({
        interestsSent: [],
        interestsReceived: [],
        shortlisted: [],
        reported: [],
        blocked: [],
      });
      return;
    }

    const [sent, received, shortlisted, reported, blocked] = await Promise.all([
      prisma.profileAction.findMany({ where: { actorId: actor.id, type: 'interest' }, select: { targetId: true } }),
      prisma.profileAction.findMany({ where: { targetId: actor.id, type: 'interest' }, select: { actorId: true } }),
      prisma.profileAction.findMany({ where: { actorId: actor.id, type: 'shortlist' }, select: { targetId: true } }),
      prisma.profileAction.findMany({ where: { actorId: actor.id, type: 'report' }, select: { targetId: true } }),
      prisma.profileAction.findMany({ where: { actorId: actor.id, type: 'block' }, select: { targetId: true } }),
    ]);

    response.json({
      interestsSent: sent.map((item) => item.targetId),
      interestsReceived: received.map((item) => item.actorId),
      shortlisted: shortlisted.map((item) => item.targetId),
      reported: reported.map((item) => item.targetId),
      blocked: blocked.map((item) => item.targetId),
    });
  } catch (error) {
    next(error);
  }
});
