import { Router } from 'express';
import { z } from 'zod';

import { prisma } from '../lib/prisma.js';
import { requireAdmin, requireAuth } from '../middleware/auth.middleware.js';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireAdmin);

adminRouter.get('/dashboard', async (_request, response, next) => {
  try {
    const [users, profiles, reports, pendingVerifications] = await Promise.all([
      prisma.user.count(),
      prisma.profile.count(),
      prisma.profileAction.count({ where: { type: 'report' } }),
      prisma.profileVerification.count({ where: { status: 'PENDING' } }),
    ]);
    response.json({
      users,
      profiles,
      reports,
      pendingVerifications,
      activeConversations: await prisma.conversation.count(),
    });
  } catch (error) {
    next(error);
  }
});

adminRouter.get('/users', async (_request, response, next) => {
  try {
    const users = await prisma.user.findMany({
      include: {
        profile: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    response.json(users.map((user) => ({
      id: user.id,
      name: user.profile?.name ?? 'Unknown',
      email: user.email ?? '',
      role: user.role,
      status: 'Active',
      joined: user.createdAt,
      profileId: user.profile?.id ?? null,
    })));
  } catch (error) {
    next(error);
  }
});

adminRouter.get('/verification', async (_request, response, next) => {
  try {
    const profiles = await prisma.profile.findMany({
      include: {
        user: { select: { id: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    const verification = await prisma.profileVerification.findMany();
    const statusMap = new Map(
      verification.map((item) => [item.profileId, item.status]),
    );
    response.json(profiles.map((profile) => ({
      id: profile.id,
      name: profile.name,
      profileType: profile.gender === 'female' ? 'Bride' : 'Groom',
      submitted: profile.createdAt,
      status: statusMap.get(profile.id) ?? 'Pending',
    })));
  } catch (error) {
    next(error);
  }
});

adminRouter.patch('/verification/:profileId', async (request, response, next) => {
  const profileParsed = z.string().uuid().safeParse(request.params.profileId);
  const bodyParsed = z.object({
    status: z.enum(['APPROVED', 'REJECTED']),
  }).safeParse(request.body);
  if (!profileParsed.success || !bodyParsed.success) {
    response.status(400).json({
      error: { code: 'INVALID_REQUEST', message: 'Invalid verification update.' },
    });
    return;
  }

  try {
    const verification = await prisma.profileVerification.upsert({
      where: { profileId: profileParsed.data },
      update: {
        status: bodyParsed.data.status,
        reviewedAt: new Date(),
        reviewedBy: request.auth!.userId,
      },
      create: {
        profileId: profileParsed.data,
        status: bodyParsed.data.status,
        reviewedAt: new Date(),
        reviewedBy: request.auth!.userId,
      },
    });
    response.json(verification);
  } catch (error) {
    next(error);
  }
});

adminRouter.get('/reports', async (_request, response, next) => {
  try {
    const actions = await prisma.profileAction.findMany({
      where: { type: 'report' },
      orderBy: { createdAt: 'desc' },
    });
    response.json(actions.map((action) => ({
      id: action.id,
      reportedProfile: action.targetId,
      reporter: action.actorId,
      reason: 'Reported by member',
      status: 'Open',
      createdAt: action.createdAt,
    })));
  } catch (error) {
    next(error);
  }
});
