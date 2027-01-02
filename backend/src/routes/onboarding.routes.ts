import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';

import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.middleware.js';

export const onboardingRouter = Router();

const uploadDirectory = path.resolve(process.cwd(), 'uploads');
await fs.mkdir(uploadDirectory, { recursive: true });
const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDirectory,
    filename: (_request, file, callback) => {
      const extension = path.extname(file.originalname).toLowerCase();
      callback(null, `${randomUUID()}${extension}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 5 },
  fileFilter: (_request, file, callback) => {
    callback(
      null,
      ['image/png', 'image/jpeg'].includes(file.mimetype),
    );
  },
});

onboardingRouter.post(
  '/photos/:profileId',
  requireAuth,
  upload.array('photos', 5),
  async (request, response, next) => {
    const parsed = z.string().uuid().safeParse(request.params.profileId);
    if (!parsed.success) {
      response.status(400).json({
        error: { code: 'INVALID_REQUEST', message: 'Invalid profile ID.' },
      });
      return;
    }

    try {
      const profile = await prisma.profile.findUnique({
        where: { id: parsed.data },
        select: { userId: true },
      });
      if (!profile || profile.userId !== request.auth!.userId) {
        response.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'You cannot upload photos for this profile.',
          },
        });
        return;
      }
      const files = (request.files as Express.Multer.File[] | undefined) ?? [];
      const photoUrls = files.map((file) => `/uploads/${file.filename}`);
      await prisma.profile.update({
        where: { id: parsed.data },
        data: { photos: photoUrls },
      });
      response.json({ photos: photoUrls });
    } catch (error) {
      next(error);
    }
  },
);

onboardingRouter.get('/draft/:profileId', requireAuth, async (request, response, next) => {
  const parsed = z.string().uuid().safeParse(request.params.profileId);
  if (!parsed.success) {
    response.status(400).json({ error: { code: 'INVALID_REQUEST', message: 'Invalid profile ID.' } });
    return;
  }
  try {
    const draft = await prisma.onboardingDraft.findUnique({ where: { profileId: parsed.data } });
    response.json(draft?.data ?? null);
  } catch (error) {
    next(error);
  }
});

onboardingRouter.put('/draft/:profileId', requireAuth, async (request, response, next) => {
  const parsed = z.string().uuid().safeParse(request.params.profileId);
  if (!parsed.success) {
    response.status(400).json({ error: { code: 'INVALID_REQUEST', message: 'Invalid profile ID.' } });
    return;
  }
  try {
    await prisma.onboardingDraft.upsert({
      where: { profileId: parsed.data },
      update: { data: request.body },
      create: { profileId: parsed.data, data: request.body },
    });
    response.json({ savedAt: new Date().toISOString() });
  } catch (error) {
    next(error);
  }
});

const onboardingSchema = z.object({
  profileId: z.string().uuid(),
  family: z.object({
    familyType: z.string().trim().min(1),
    fatherOccupation: z.string(),
    motherOccupation: z.string(),
    siblings: z.string(),
    familyValues: z.string().trim().min(1),
  }),
  photos: z.object({
    fileNames: z.array(z.string()).max(6),
  }),
  lifestyle: z.object({
    diet: z.string().trim().min(1),
    drinking: z.string().trim().min(1),
    smoking: z.string().trim().min(1),
    languages: z.string().trim().min(1),
  }),
  horoscope: z.object({
    rashi: z.string(),
    nakshatra: z.string(),
    manglik: z.string(),
    kundaliAvailable: z.boolean(),
  }),
  preferences: z.object({
    minAge: z.number().int().min(18),
    maxAge: z.number().int().max(70),
    expectedEducation: z.string(),
    expectedProfession: z.string(),
    preferredLocations: z.string(),
    acceptDivorced: z.boolean(),
    partnerNotes: z.string(),
  }),
});

onboardingRouter.post('/', requireAuth, async (request, response, next) => {
  const parsed = onboardingSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({
      error: {
        code: 'INVALID_REQUEST',
        message: 'Provide complete and valid onboarding details.',
        details: parsed.error.flatten(),
      },
    });
    return;
  }

  const { profileId, family, photos, lifestyle, horoscope, preferences } =
    parsed.data;

  try {
    const existing = await prisma.profile.findUnique({
      where: { id: profileId },
      select: { id: true },
    });
    if (!existing) {
      response.status(404).json({
        error: { code: 'PROFILE_NOT_FOUND', message: 'Profile was not found.' },
      });
      return;
    }

    await prisma.profile.update({
      where: { id: profileId },
      data: {
        familyType: family.familyType,
        fatherOccupation: family.fatherOccupation || null,
        motherOccupation: family.motherOccupation || null,
        siblings: family.siblings || null,
        familyValues: family.familyValues,
        photos: photos.fileNames,
        diet: lifestyle.diet,
        drinking: lifestyle.drinking,
        smoking: lifestyle.smoking,
        languages: lifestyle.languages,
        rashi: horoscope.rashi || null,
        nakshatra: horoscope.nakshatra || null,
        manglik: horoscope.manglik || null,
        kundaliAvailable: horoscope.kundaliAvailable,
        minAge: preferences.minAge,
        maxAge: preferences.maxAge,
        expectedEducation: preferences.expectedEducation || null,
        expectedProfession: preferences.expectedProfession || null,
        preferredLocations: preferences.preferredLocations || null,
        acceptDivorced: preferences.acceptDivorced,
        partnerNotes: preferences.partnerNotes || null,
      },
    });

    response.json({ profileId });
  } catch (error) {
    next(error);
  }
});
