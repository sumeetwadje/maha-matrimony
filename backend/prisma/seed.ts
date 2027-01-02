import bcrypt from 'bcryptjs';

import { env } from '../src/config/env.js';
import { prisma } from '../src/lib/prisma.js';

async function main(): Promise<void> {
  const adminPasswordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 12);
  const memberPasswordHash = await bcrypt.hash(
    env.DEMO_MEMBER_PASSWORD,
    12,
  );

  await prisma.user.upsert({
    where: { mobileNumber: env.ADMIN_MOBILE },
    update: {
      email: env.ADMIN_EMAIL,
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
    },
    create: {
      mobileNumber: env.ADMIN_MOBILE,
      email: env.ADMIN_EMAIL,
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
    },
  });

  await prisma.user.upsert({
    where: { mobileNumber: env.DEMO_MEMBER_MOBILE },
    update: {
      passwordHash: memberPasswordHash,
      role: 'MEMBER',
    },
    create: {
      mobileNumber: env.DEMO_MEMBER_MOBILE,
      passwordHash: memberPasswordHash,
      role: 'MEMBER',
    },
  });

  const communities = [
    {
      code: '96-KULI-MARATHA',
      name: '96 Kuli Maratha',
      nameMarathi: '९६ कुळी मराठा',
    },
    {
      code: 'MARATHA',
      name: 'Maratha',
      nameMarathi: 'मराठा',
    },
    {
      code: 'KUNBI-MARATHA',
      name: 'Kunbi Maratha',
      nameMarathi: 'कुणबी मराठा',
    },
  ];

  for (const community of communities) {
    await prisma.community.upsert({
      where: { code: community.code },
      update: community,
      create: community,
    });
  }

  const testProfiles = [
    {
      mobileNumber: '8806897406',
      email: 'test1@example.com',
      name: 'Ananya Deshpande',
      gender: 'female',
      dateOfBirth: new Date('1997-04-12'),
      heightCm: 165,
      maritalStatus: 'never-married',
      communityId: 'MARATHA',
      currentCity: 'Pune',
      state: 'Maharashtra',
      nativeVillage: 'Kolhapur',
      district: 'Pune',
      taluka: 'Haveli',
      qualification: 'MBBS, MD',
      occupation: 'Doctor',
      annualIncome: '1500000',
      familyType: 'nuclear',
      diet: 'vegetarian',
      rashi: 'Vrishabha',
      nakshatra: 'Rohini',
      photos: ['/uploads/test-ananya.svg'],
    },
    {
      mobileNumber: '8806897407',
      email: 'test2@example.com',
      name: 'Prajakta Kulkarni',
      gender: 'female',
      dateOfBirth: new Date('1996-09-23'),
      heightCm: 162,
      maritalStatus: 'never-married',
      communityId: 'MARATHA',
      currentCity: 'Mumbai',
      state: 'Maharashtra',
      nativeVillage: 'Satara',
      district: 'Mumbai',
      taluka: 'Mumbai',
      qualification: 'M.Arch',
      occupation: 'Architect',
      annualIncome: '1200000',
      familyType: 'joint',
      diet: 'vegetarian',
      rashi: 'Karka',
      nakshatra: 'Punarvasu',
      photos: ['/uploads/test-prajakta.svg'],
    },
    {
      mobileNumber: '8806897408',
      email: 'test3@example.com',
      name: 'Omkar Deshmukh',
      gender: 'male',
      dateOfBirth: new Date('1994-02-18'),
      heightCm: 178,
      maritalStatus: 'never-married',
      communityId: 'MARATHA',
      currentCity: 'Nagpur',
      state: 'Maharashtra',
      nativeVillage: 'Amravati',
      district: 'Nagpur',
      taluka: 'Nagpur',
      qualification: 'B.E.',
      occupation: 'Civil Engineer',
      annualIncome: '1000000',
      familyType: 'nuclear',
      diet: 'vegetarian',
      rashi: 'Tula',
      nakshatra: 'Swati',
      photos: ['/uploads/test-omkar.svg'],
    },
    {
      mobileNumber: '8806897409',
      email: 'test4@example.com',
      name: 'Sanket Patil',
      gender: 'male',
      dateOfBirth: new Date('1995-06-08'),
      heightCm: 177,
      maritalStatus: 'never-married',
      communityId: 'MARATHA',
      currentCity: 'Pune',
      state: 'Maharashtra',
      nativeVillage: 'Satara',
      district: 'Pune',
      taluka: 'Haveli',
      qualification: 'MBA',
      occupation: 'Entrepreneur',
      annualIncome: '2000000',
      familyType: 'nuclear',
      diet: 'vegetarian',
      rashi: 'Vrishabha',
      nakshatra: 'Rohini',
      photos: ['/uploads/test-sanket.svg'],
    },
  ];

  const testPasswordHash = await bcrypt.hash('Test@123', 12);
  const testProfileCodes: Record<string, string> = {
    '8806897406': 'VM-5CD48FD4E7',
    '8806897407': 'VM-4FC16C7090',
    '8806897408': 'VM-83860FB0A5',
    '8806897409': 'VM-2FF902DEDB',
  };
  for (const profile of testProfiles) {
    const user = await prisma.user.upsert({
      where: { mobileNumber: profile.mobileNumber },
      update: {
        email: profile.email,
        passwordHash: testPasswordHash,
        role: 'MEMBER',
      },
      create: {
        mobileNumber: profile.mobileNumber,
        email: profile.email,
        passwordHash: testPasswordHash,
        role: 'MEMBER',
      },
    });
    await prisma.profile.upsert({
      where: { userId: user.id },
      update: {
        profileCode: testProfileCodes[profile.mobileNumber],
        name: profile.name,
        gender: profile.gender,
        dateOfBirth: profile.dateOfBirth,
        heightCm: profile.heightCm,
        maritalStatus: profile.maritalStatus,
        communityId: profile.communityId,
        currentCity: profile.currentCity,
        state: profile.state,
        nativeVillage: profile.nativeVillage,
        district: profile.district,
        taluka: profile.taluka,
        qualification: profile.qualification,
        occupation: profile.occupation,
        annualIncome: profile.annualIncome,
        familyType: profile.familyType,
        diet: profile.diet,
        rashi: profile.rashi,
        nakshatra: profile.nakshatra,
        photos: profile.photos,
      },
      create: {
        userId: user.id,
        profileCode: testProfileCodes[profile.mobileNumber],
        profileType: 'SELF',
        name: profile.name,
        gender: profile.gender,
        dateOfBirth: profile.dateOfBirth,
        heightCm: profile.heightCm,
        maritalStatus: profile.maritalStatus,
        communityId: profile.communityId,
        currentCity: profile.currentCity,
        state: profile.state,
        nativeVillage: profile.nativeVillage,
        district: profile.district,
        taluka: profile.taluka,
        qualification: profile.qualification,
        occupation: profile.occupation,
        annualIncome: profile.annualIncome,
        familyType: profile.familyType,
        diet: profile.diet,
        rashi: profile.rashi,
        nakshatra: profile.nakshatra,
        photos: profile.photos,
      },
    });
  }

  console.log('Database seed completed.');
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
