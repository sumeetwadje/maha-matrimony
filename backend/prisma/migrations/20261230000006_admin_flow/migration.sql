CREATE TABLE "ProfileVerification" (
    "id" UUID NOT NULL,
    "profileId" UUID NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "reviewedAt" TIMESTAMP(3),
    "reviewedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ProfileVerification_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "ProfileVerification_profileId_key" ON "ProfileVerification"("profileId");
