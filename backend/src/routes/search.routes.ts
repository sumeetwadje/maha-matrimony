import { Router } from 'express';
import { z } from 'zod';

import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.middleware.js';

export const searchRouter = Router();

const searchSchema = z.object({
  profileId: z.string().trim().optional(),
  lookingFor: z.enum(['Bride', 'Groom']).optional(),
  minAge: z.coerce.number().int().min(18).optional(),
  maxAge: z.coerce.number().int().max(70).optional(),
  location: z.string().optional(),
  education: z.string().optional(),
  profession: z.string().optional(),
  maritalStatus: z.string().optional(),
  heightMin: z.coerce.number().int().optional(),
  heightMax: z.coerce.number().int().optional(),
  surname: z.string().optional(),
  subCommunity: z.string().optional(),
  nativeVillage: z.string().optional(),
  district: z.string().optional(),
  taluka: z.string().optional(),
  annualIncome: z.string().optional(),
  familyType: z.string().optional(),
  diet: z.string().optional(),
  horoscope: z.string().optional(),
});

function getProfileIdFilter(profileId?: string) {
  if (!profileId) {
    return null;
  }
  return z.string().uuid().safeParse(profileId).success
    ? { id: profileId }
    : { profileCode: profileId.toUpperCase() };
}

searchRouter.get('/', requireAuth, async (request, response, next) => {
  const parsed = searchSchema.safeParse(request.query);
  if (!parsed.success) {
    response.status(400).json({
      error: {
        code: 'INVALID_REQUEST',
        message: 'Invalid search filters.',
        details: parsed.error.flatten(),
      },
    });
    return;
  }

  const filters = parsed.data;
  const profileIdFilter = getProfileIdFilter(filters.profileId);
  const now = new Date();
  const maxDob = filters.minAge
    ? new Date(now.getFullYear() - filters.minAge, now.getMonth(), now.getDate())
    : undefined;
  const minDob = filters.maxAge
    ? new Date(now.getFullYear() - filters.maxAge - 1, now.getMonth(), now.getDate())
    : undefined;

  try {
    const subjectProfile = request.auth?.userId
      ? await prisma.profile.findUnique({
          where: { userId: request.auth.userId },
          include: { user: { select: { id: true } } },
        })
      : null;
    const profiles = await prisma.profile.findMany({
      where: profileIdFilter ?? {
        user: {
          OR: [
            { settings: null },
            { settings: { is: { hideFromSearch: false } } },
          ],
        },
        ...(filters.lookingFor
          ? { gender: filters.lookingFor === 'Bride' ? 'female' : 'male' }
          : {}),
        ...(maxDob ? { dateOfBirth: { lte: maxDob } } : {}),
        ...(minDob ? { dateOfBirth: { gte: minDob } } : {}),
        ...(filters.location
          ? {
              OR: [
                { currentCity: { contains: filters.location, mode: 'insensitive' } },
                { state: { contains: filters.location, mode: 'insensitive' } },
              ],
            }
          : {}),
        ...(filters.education
          ? { qualification: { contains: filters.education, mode: 'insensitive' } }
          : {}),
        ...(filters.profession
          ? { occupation: { contains: filters.profession, mode: 'insensitive' } }
          : {}),
        ...(filters.maritalStatus
          ? { maritalStatus: { equals: filters.maritalStatus, mode: 'insensitive' } }
          : {}),
        ...(filters.heightMin
          ? { heightCm: { gte: filters.heightMin } }
          : {}),
        ...(filters.heightMax
          ? { heightCm: { lte: filters.heightMax } }
          : {}),
        ...(filters.surname
          ? { surname: { contains: filters.surname, mode: 'insensitive' } }
          : {}),
        ...(filters.subCommunity
          ? { subCommunityId: { contains: filters.subCommunity, mode: 'insensitive' } }
          : {}),
        ...(filters.nativeVillage
          ? { nativeVillage: { contains: filters.nativeVillage, mode: 'insensitive' } }
          : {}),
        ...(filters.district
          ? { district: { contains: filters.district, mode: 'insensitive' } }
          : {}),
        ...(filters.taluka
          ? { taluka: { contains: filters.taluka, mode: 'insensitive' } }
          : {}),
        ...(filters.annualIncome
          ? { annualIncome: { contains: filters.annualIncome, mode: 'insensitive' } }
          : {}),
        ...(filters.familyType
          ? { familyType: { equals: filters.familyType, mode: 'insensitive' } }
          : {}),
        ...(filters.diet
          ? { diet: { equals: filters.diet, mode: 'insensitive' } }
          : {}),
        ...(filters.horoscope
          ? {
              OR: [
                { rashi: { equals: filters.horoscope, mode: 'insensitive' } },
                { nakshatra: { equals: filters.horoscope, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: {
        user: {
          select: {
            id: true,
            createdAt: true,
            settings: {
              select: { hideFromSearch: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    response.json(
      profiles.map((profile) => {
        const score = scoreProfile(subjectProfile, profile);
        return {
        id: profile.id,
        name: profile.name,
        age: calculateAge(profile.dateOfBirth),
        height: profile.heightCm ? `${Math.floor(profile.heightCm / 30.48)} ft ${Math.round((profile.heightCm % 30.48) / 2.54)} in` : '',
        location: `${profile.currentCity}, ${profile.state}`,
        nativePlace: profile.nativeVillage ?? profile.district ?? profile.state,
        profession: profile.occupation,
        education: profile.qualification,
        annualIncome: profile.annualIncome ?? '',
        maritalStatus: profile.maritalStatus,
        familyType: profile.familyType ?? '',
        lifestyle: {
          diet: profile.diet ?? '',
          drinking: profile.drinking ?? '',
          smoking: profile.smoking ?? '',
        },
        community: profile.communityId,
        surname: profile.surname ?? '',
        subCommunity: profile.subCommunityId ?? undefined,
        district: profile.district ?? undefined,
        taluka: profile.taluka ?? undefined,
        about: '',
        gender: profile.gender === 'female' ? 'Bride' : 'Groom',
        image: profile.photos[0] ?? '',
        photos: profile.photos,
        compatibility: score,
        verified: false,
        family: {
          type: profile.familyType ?? '',
          values: profile.familyValues ?? '',
          father: profile.fatherOccupation ?? '',
          mother: profile.motherOccupation ?? '',
        },
        horoscope: {
          rashi: profile.rashi ?? '',
          nakshatra: profile.nakshatra ?? '',
          manglik: profile.manglik ?? '',
        },
        preferences: [],
        };
      }),
    );
  } catch (error) {
    next(error);
  }
});

searchRouter.get('/recommendations', requireAuth, async (request, response, next) => {
  const lookingFor = z.enum(['Bride', 'Groom']).default('Groom').parse(request.query.lookingFor);
  try {
    const subjectProfile = await prisma.profile.findUnique({
      where: { userId: request.auth!.userId },
    });

    searchRouter.get('/__disabled-public', async (request, response, next) => {
      const parsed = searchSchema.safeParse(request.query);
      if (!parsed.success) {
        response.status(400).json({
          error: {
            code: 'INVALID_REQUEST',
            message: 'Invalid search filters.',
            details: parsed.error.flatten(),
          },
        });
        return;
      }

      const filters = parsed.data;
      const profileIdFilter = getProfileIdFilter(filters.profileId);
      const now = new Date();
      const maxDob = filters.minAge
        ? new Date(now.getFullYear() - filters.minAge, now.getMonth(), now.getDate())
        : undefined;
      const minDob = filters.maxAge
        ? new Date(now.getFullYear() - filters.maxAge - 1, now.getMonth(), now.getDate())
        : undefined;

      try {
        const profiles = await prisma.profile.findMany({
          where: profileIdFilter ?? {
            ...(filters.lookingFor
              ? { gender: filters.lookingFor === 'Bride' ? 'female' : 'male' }
              : {}),
            ...(maxDob ? { dateOfBirth: { lte: maxDob } } : {}),
            ...(minDob ? { dateOfBirth: { gte: minDob } } : {}),
            ...(filters.location
              ? {
                  OR: [
                    { currentCity: { contains: filters.location, mode: 'insensitive' } },
                    { state: { contains: filters.location, mode: 'insensitive' } },
                  ],
                }
              : {}),
            ...(filters.education
              ? { qualification: { contains: filters.education, mode: 'insensitive' } }
              : {}),
            ...(filters.profession
              ? { occupation: { contains: filters.profession, mode: 'insensitive' } }
              : {}),
            ...(filters.maritalStatus
              ? { maritalStatus: { equals: filters.maritalStatus, mode: 'insensitive' } }
              : {}),
            ...(filters.heightMin
              ? { heightCm: { gte: filters.heightMin } }
              : {}),
            ...(filters.heightMax
              ? { heightCm: { lte: filters.heightMax } }
              : {}),
            ...(filters.surname
              ? { surname: { contains: filters.surname, mode: 'insensitive' } }
              : {}),
            ...(filters.subCommunity
              ? { subCommunityId: { contains: filters.subCommunity, mode: 'insensitive' } }
              : {}),
            ...(filters.nativeVillage
              ? { nativeVillage: { contains: filters.nativeVillage, mode: 'insensitive' } }
              : {}),
            ...(filters.district
              ? { district: { contains: filters.district, mode: 'insensitive' } }
              : {}),
            ...(filters.taluka
              ? { taluka: { contains: filters.taluka, mode: 'insensitive' } }
              : {}),
            ...(filters.annualIncome
              ? { annualIncome: { contains: filters.annualIncome, mode: 'insensitive' } }
              : {}),
            ...(filters.familyType
              ? { familyType: { equals: filters.familyType, mode: 'insensitive' } }
              : {}),
            ...(filters.diet
              ? { diet: { equals: filters.diet, mode: 'insensitive' } }
              : {}),
            ...(filters.horoscope
              ? {
                  OR: [
                    { rashi: { equals: filters.horoscope, mode: 'insensitive' } },
                    { nakshatra: { equals: filters.horoscope, mode: 'insensitive' } },
                  ],
                }
              : {}),
            user: {
              OR: [
                { settings: null },
                { settings: { hideFromSearch: false } },
              ],
            },
          },
          select: {
            id: true,
            profileCode: true,
            name: true,
            dateOfBirth: true,
            heightCm: true,
            currentCity: true,
            state: true,
            district: true,
            nativeVillage: true,
            qualification: true,
            occupation: true,
            annualIncome: true,
            photos: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' },
        });

        response.json(profiles.map((profile) => ({
          id: profile.id,
          profileCode: profile.profileCode,
          name: profile.name,
          age: calculateAge(profile.dateOfBirth),
          dateOfBirth: profile.dateOfBirth,
          registeredAt: profile.createdAt,
          height: profile.heightCm
            ? `${Math.floor(profile.heightCm / 30.48)} ft ${Math.round((profile.heightCm % 30.48) / 2.54)} in`
            : '',
          location: `${profile.currentCity}, ${profile.state}`,
          nativeDistrict: profile.district ?? profile.nativeVillage ?? profile.state,
          profession: profile.occupation,
          education: profile.qualification,
          annualIncome: profile.annualIncome ?? '',
          image: profile.photos[0] ?? '',
          photos: profile.photos,
          compatibility: 0,
        })));
      } catch (error) {
        next(error);
      }
    });

    searchRouter.get('/__disabled-public/profile/:id', async (request, response, next) => {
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
          select: {
            id: true,
            profileCode: true,
            name: true,
            dateOfBirth: true,
            heightCm: true,
            currentCity: true,
            state: true,
            district: true,
            nativeVillage: true,
            qualification: true,
            occupation: true,
            annualIncome: true,
            photos: true,
            createdAt: true,
            user: {
              select: {
                settings: {
                  select: { hideFromSearch: true },
                },
              },
            },
          },
        });
        if (!profile || profile.user.settings?.hideFromSearch) {
          response.status(404).json({
            error: { code: 'PROFILE_NOT_FOUND', message: 'Profile was not found.' },
          });
          return;
        }
        response.json({
          id: profile.id,
          profileCode: profile.profileCode,
          name: profile.name,
          age: calculateAge(profile.dateOfBirth),
          dateOfBirth: profile.dateOfBirth,
          registeredAt: profile.createdAt,
          height: profile.heightCm
            ? `${Math.floor(profile.heightCm / 30.48)} ft ${Math.round((profile.heightCm % 30.48) / 2.54)} in`
            : '',
          location: `${profile.currentCity}, ${profile.state}`,
          nativeDistrict: profile.district ?? profile.nativeVillage ?? profile.state,
          profession: profile.occupation,
          education: profile.qualification,
          annualIncome: profile.annualIncome ?? '',
          image: profile.photos[0] ?? '',
          photos: profile.photos,
        });
      } catch (error) {
        next(error);
      }
    });
    const profiles = await prisma.profile.findMany({
      where: {
        gender: lookingFor === 'Bride' ? 'female' : 'male',
        user: {
          settings: {
            is: {
              showToRecommendedMatches: true,
            },
          },
        },
      },
      include: {
        user: {
          select: {
            id: true,
            settings: {
              select: { showToRecommendedMatches: true },
            },
          },
        },
      },
      take: 12,
      orderBy: { createdAt: 'desc' },
    });

    response.json(profiles.map((profile) => ({
      id: profile.id,
      name: profile.name,
      age: calculateAge(profile.dateOfBirth),
      location: `${profile.currentCity}, ${profile.state}`,
      profession: profile.occupation,
      image: profile.photos[0] ?? '',
      photos: profile.photos,
      compatibility: scoreProfile(subjectProfile, profile),
    })));
  } catch (error) {
    next(error);
  }
});

searchRouter.get('/profile/:id', requireAuth, async (request, response, next) => {
  const parsed = z.string().uuid().safeParse(request.params.id);
  if (!parsed.success) {
    response.status(400).json({
      error: { code: 'INVALID_REQUEST', message: 'Invalid profile ID.' },
    });
    return;
  }
  try {
    const subjectProfile = await prisma.profile.findUnique({
      where: { userId: request.auth!.userId },
    });
    const profile = await prisma.profile.findUnique({
      where: { id: parsed.data },
    });
    if (!profile) {
      response.status(404).json({
        error: { code: 'PROFILE_NOT_FOUND', message: 'Profile was not found.' },
      });
      return;
    }
    response.json({
      id: profile.id,
      name: profile.name,
      age: calculateAge(profile.dateOfBirth),
      height: profile.heightCm ? `${Math.floor(profile.heightCm / 30.48)} ft ${Math.round((profile.heightCm % 30.48) / 2.54)} in` : '',
      location: `${profile.currentCity}, ${profile.state}`,
      nativePlace: profile.nativeVillage ?? profile.district ?? profile.state,
      profession: profile.occupation,
      education: profile.qualification,
      annualIncome: profile.annualIncome ?? '',
      maritalStatus: profile.maritalStatus,
      familyType: profile.familyType ?? '',
      lifestyle: {
        diet: profile.diet ?? '',
        drinking: profile.drinking ?? '',
        smoking: profile.smoking ?? '',
      },
      community: profile.communityId,
      surname: profile.surname ?? '',
      subCommunity: profile.subCommunityId ?? undefined,
      district: profile.district ?? undefined,
      taluka: profile.taluka ?? undefined,
      about: '',
      gender: profile.gender === 'female' ? 'Bride' : 'Groom',
      image: profile.photos[0] ?? '',
      photos: profile.photos,
      compatibility: scoreProfile(subjectProfile, profile),
      verified: false,
      family: {
        type: profile.familyType ?? '',
        values: profile.familyValues ?? '',
        father: profile.fatherOccupation ?? '',
        mother: profile.motherOccupation ?? '',
      },
      horoscope: {
        rashi: profile.rashi ?? '',
        nakshatra: profile.nakshatra ?? '',
        manglik: profile.manglik ?? '',
      },
      preferences: [],
    });
  } catch (error) {
    next(error);
  }
});

searchRouter.get('/public', async (request, response, next) => {
  const parsed = searchSchema.safeParse(request.query);
  if (!parsed.success) {
    response.status(400).json({
      error: {
        code: 'INVALID_REQUEST',
        message: 'Invalid search filters.',
        details: parsed.error.flatten(),
      },
    });
    return;
  }

  const filters = parsed.data;
  const profileIdFilter = getProfileIdFilter(filters.profileId);
  const now = new Date();
  const maxDob = filters.minAge
    ? new Date(now.getFullYear() - filters.minAge, now.getMonth(), now.getDate())
    : undefined;
  const minDob = filters.maxAge
    ? new Date(now.getFullYear() - filters.maxAge - 1, now.getMonth(), now.getDate())
    : undefined;

  try {
    const profiles = await prisma.profile.findMany({
      where: profileIdFilter ?? {
        ...(filters.lookingFor
          ? { gender: filters.lookingFor === 'Bride' ? 'female' : 'male' }
          : {}),
        ...(maxDob ? { dateOfBirth: { lte: maxDob } } : {}),
        ...(minDob ? { dateOfBirth: { gte: minDob } } : {}),
        ...(filters.location
          ? {
              OR: [
                { currentCity: { contains: filters.location, mode: 'insensitive' } },
                { state: { contains: filters.location, mode: 'insensitive' } },
              ],
            }
          : {}),
        ...(filters.education
          ? { qualification: { contains: filters.education, mode: 'insensitive' } }
          : {}),
        ...(filters.profession
          ? { occupation: { contains: filters.profession, mode: 'insensitive' } }
          : {}),
        ...(filters.maritalStatus
          ? { maritalStatus: { equals: filters.maritalStatus, mode: 'insensitive' } }
          : {}),
        ...(filters.heightMin
          ? { heightCm: { gte: filters.heightMin } }
          : {}),
        ...(filters.heightMax
          ? { heightCm: { lte: filters.heightMax } }
          : {}),
        ...(filters.surname
          ? { surname: { contains: filters.surname, mode: 'insensitive' } }
          : {}),
        ...(filters.subCommunity
          ? { subCommunityId: { contains: filters.subCommunity, mode: 'insensitive' } }
          : {}),
        ...(filters.nativeVillage
          ? { nativeVillage: { contains: filters.nativeVillage, mode: 'insensitive' } }
          : {}),
        ...(filters.district
          ? { district: { contains: filters.district, mode: 'insensitive' } }
          : {}),
        ...(filters.taluka
          ? { taluka: { contains: filters.taluka, mode: 'insensitive' } }
          : {}),
        ...(filters.annualIncome
          ? { annualIncome: { contains: filters.annualIncome, mode: 'insensitive' } }
          : {}),
        ...(filters.familyType
          ? { familyType: { equals: filters.familyType, mode: 'insensitive' } }
          : {}),
        ...(filters.diet
          ? { diet: { equals: filters.diet, mode: 'insensitive' } }
          : {}),
        ...(filters.horoscope
          ? {
              OR: [
                { rashi: { equals: filters.horoscope, mode: 'insensitive' } },
                { nakshatra: { equals: filters.horoscope, mode: 'insensitive' } },
              ],
            }
          : {}),
        },
      select: {
        id: true,
        name: true,
        dateOfBirth: true,
        heightCm: true,
        currentCity: true,
        state: true,
        district: true,
        nativeVillage: true,
        qualification: true,
        occupation: true,
        annualIncome: true,
        photos: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    response.json(profiles.map((profile) => ({
      id: profile.id,
      name: profile.name,
      age: calculateAge(profile.dateOfBirth),
      dateOfBirth: profile.dateOfBirth,
      registeredAt: profile.createdAt,
      height: profile.heightCm
        ? `${Math.floor(profile.heightCm / 30.48)} ft ${Math.round((profile.heightCm % 30.48) / 2.54)} in`
        : '',
      location: `${profile.currentCity}, ${profile.state}`,
      nativeDistrict: profile.district ?? profile.nativeVillage ?? profile.state,
      profession: profile.occupation,
      education: profile.qualification,
      annualIncome: profile.annualIncome ?? '',
      image: profile.photos[0] ?? '',
      photos: profile.photos,
      compatibility: 0,
    })));
  } catch (error) {
    next(error);
  }
});

searchRouter.get('/public/profile/:id', async (request, response, next) => {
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
      select: {
        id: true,
        name: true,
        dateOfBirth: true,
        heightCm: true,
        currentCity: true,
        state: true,
        district: true,
        nativeVillage: true,
        qualification: true,
        occupation: true,
        annualIncome: true,
        photos: true,
        createdAt: true,
      },
    });
    if (!profile) {
      response.status(404).json({
        error: { code: 'PROFILE_NOT_FOUND', message: 'Profile was not found.' },
      });
      return;
    }
    response.json({
      id: profile.id,
      name: profile.name,
      age: calculateAge(profile.dateOfBirth),
      dateOfBirth: profile.dateOfBirth,
      registeredAt: profile.createdAt,
      height: profile.heightCm
        ? `${Math.floor(profile.heightCm / 30.48)} ft ${Math.round((profile.heightCm % 30.48) / 2.54)} in`
        : '',
      location: `${profile.currentCity}, ${profile.state}`,
      nativeDistrict: profile.district ?? profile.nativeVillage ?? profile.state,
      profession: profile.occupation,
      education: profile.qualification,
      annualIncome: profile.annualIncome ?? '',
      image: profile.photos[0] ?? '',
      photos: profile.photos,
    });
  } catch (error) {
    next(error);
  }
});

function calculateAge(dateOfBirth: Date): number {
  const today = new Date();
  let age = today.getFullYear() - dateOfBirth.getFullYear();
  const monthDiff = today.getMonth() - dateOfBirth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dateOfBirth.getDate())) {
    age--;
  }
  return age;
}

function scoreProfile(
  subject: Awaited<ReturnType<typeof prisma.profile.findUnique>>,
  candidate: {
    dateOfBirth: Date;
    communityId: string;
    qualification: string;
    occupation: string;
    currentCity: string;
    state: string;
    familyType: string | null;
    diet: string | null;
    rashi: string | null;
    nakshatra: string | null;
    minAge: number | null;
    maxAge: number | null;
  },
): number {
  if (!subject) {
    return 80;
  }

  const candidateAge = calculateAge(candidate.dateOfBirth);
  const subjectAge = calculateAge(subject.dateOfBirth);
  const preferredMin = subject.minAge ?? subjectAge - 5;
  const preferredMax = subject.maxAge ?? subjectAge + 5;
  let score = subject.communityId === candidate.communityId ? 20 : 0;

  if (candidateAge >= preferredMin && candidateAge <= preferredMax) {
    score += 15;
  } else {
    const distance = Math.min(
      Math.abs(candidateAge - preferredMin),
      Math.abs(candidateAge - preferredMax),
    );
    score += Math.max(0, 15 - distance * 3);
  }

  const subjectEducation = subject.qualification.toLowerCase();
  const candidateEducation = candidate.qualification.toLowerCase();
  const educationMatch =
    candidateEducation.includes(subjectEducation.split(/\s+/)[0]) ||
    subjectEducation.includes(candidateEducation.split(/\s+/)[0]);
  score += educationMatch ? 15 : 7;

  const professionMatch =
    candidate.occupation.toLowerCase().includes(subject.occupation.toLowerCase()) ||
    subject.occupation.toLowerCase().includes(candidate.occupation.toLowerCase());
  score += professionMatch ? 10 : 5;

  const candidateLocation =
    `${candidate.currentCity} ${candidate.state}`.toLowerCase();
  score +=
    candidateLocation.includes(subject.state.toLowerCase()) ||
    candidateLocation.includes(subject.currentCity.toLowerCase())
      ? 10
      : 5;
  score += subject.familyType === candidate.familyType ? 15 : 7;
  score += subject.diet === candidate.diet ? 10 : 5;
  score +=
    (subject.rashi && subject.rashi === candidate.rashi) ||
    (subject.nakshatra && subject.nakshatra === candidate.nakshatra)
      ? 5
      : 2;

  return Math.min(100, score);
}
