import { Router } from 'express';
import { z } from 'zod';

import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.middleware.js';

export const messagingRouter = Router();

async function getActorProfile(userId: string) {
  return prisma.profile.findUnique({
    where: { userId },
    select: { id: true, name: true },
  });
}

messagingRouter.get('/conversations', requireAuth, async (request, response, next) => {
  try {
    const actor = await getActorProfile(request.auth!.userId);
    if (!actor) {
      response.status(404).json({
        error: { code: 'PROFILE_NOT_FOUND', message: 'Profile was not found.' },
      });
      return;
    }

    const conversations = await prisma.conversation.findMany({
      where: {
        OR: [
          { participant1Id: actor.id },
          { participant2Id: actor.id },
        ],
      },
      include: {
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    const participantIds = [
      ...new Set(
        conversations.flatMap((conversation) =>
          conversation.participant1Id === actor.id
            ? [conversation.participant2Id]
            : [conversation.participant1Id],
        ),
      ),
    ];
    const participants = await prisma.profile.findMany({
      where: { id: { in: participantIds } },
      select: { id: true, name: true, photos: true },
    });
    const participantMap = new Map(
      participants.map((participant) => [participant.id, participant]),
    );

    response.json(
      conversations.map((conversation) => {
        const otherId =
          conversation.participant1Id === actor.id
            ? conversation.participant2Id
            : conversation.participant1Id;
        return {
          id: conversation.id,
          participant: participantMap.get(otherId),
          lastMessage: conversation.messages[0] ?? null,
        };
      }),
    );
  } catch (error) {
    next(error);
  }
});

messagingRouter.post('/conversations/:participantId', requireAuth, async (request, response, next) => {
  const parsed = z.string().uuid().safeParse(request.params.participantId);
  if (!parsed.success) {
    response.status(400).json({
      error: { code: 'INVALID_REQUEST', message: 'Invalid participant profile ID.' },
    });
    return;
  }

  try {
    const actor = await getActorProfile(request.auth!.userId);
    if (!actor) {
      response.status(404).json({
        error: { code: 'PROFILE_NOT_FOUND', message: 'Profile was not found.' },
      });
      return;
    }
    if (actor.id === parsed.data) {
      response.status(400).json({
        error: { code: 'INVALID_CONVERSATION', message: 'Cannot message your own profile.' },
      });
      return;
    }

    const participant1Id =
      actor.id < parsed.data ? actor.id : parsed.data;
    const participant2Id =
      actor.id < parsed.data ? parsed.data : actor.id;
    const conversation = await prisma.conversation.upsert({
      where: {
        participant1Id_participant2Id: {
          participant1Id,
          participant2Id,
        },
      },
      update: {},
      create: { participant1Id, participant2Id },
    });
    response.status(201).json(conversation);
  } catch (error) {
    next(error);
  }
});

messagingRouter.get('/conversations/:conversationId/messages', requireAuth, async (request, response, next) => {
  const parsed = z.string().uuid().safeParse(request.params.conversationId);
  if (!parsed.success) {
    response.status(400).json({
      error: { code: 'INVALID_REQUEST', message: 'Invalid conversation ID.' },
    });
    return;
  }

  try {
    const actor = await getActorProfile(request.auth!.userId);
    if (!actor) {
      response.status(404).json({
        error: { code: 'PROFILE_NOT_FOUND', message: 'Profile was not found.' },
      });
      return;
    }
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: parsed.data,
        OR: [
          { participant1Id: actor.id },
          { participant2Id: actor.id },
        ],
      },
    });
    if (!conversation) {
      response.status(404).json({
        error: { code: 'CONVERSATION_NOT_FOUND', message: 'Conversation was not found.' },
      });
      return;
    }

    await prisma.message.updateMany({
      where: {
        conversationId: conversation.id,
        senderProfileId: { not: actor.id },
        readAt: null,
      },
      data: { readAt: new Date() },
    });
    const messages = await prisma.message.findMany({
      where: { conversationId: conversation.id },
      orderBy: { createdAt: 'asc' },
    });
    response.json(messages);
  } catch (error) {
    next(error);
  }
});

messagingRouter.post('/conversations/:conversationId/messages', requireAuth, async (request, response, next) => {
  const conversationParsed = z.string().uuid().safeParse(request.params.conversationId);
  const bodyParsed = z.object({
    body: z.string().trim().min(1).max(2000),
  }).safeParse(request.body);
  if (!conversationParsed.success || !bodyParsed.success) {
    response.status(400).json({
      error: { code: 'INVALID_REQUEST', message: 'Invalid message.' },
    });
    return;
  }

  try {
    const actor = await getActorProfile(request.auth!.userId);
    if (!actor) {
      response.status(404).json({
        error: { code: 'PROFILE_NOT_FOUND', message: 'Profile was not found.' },
      });
      return;
    }
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: conversationParsed.data,
        OR: [
          { participant1Id: actor.id },
          { participant2Id: actor.id },
        ],
      },
    });
    if (!conversation) {
      response.status(404).json({
        error: { code: 'CONVERSATION_NOT_FOUND', message: 'Conversation was not found.' },
      });
      return;
    }

    const message = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderProfileId: actor.id,
        body: bodyParsed.data.body,
      },
    });
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { updatedAt: new Date() },
    });
    response.status(201).json(message);
  } catch (error) {
    next(error);
  }
});
