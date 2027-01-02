CREATE TABLE "UserSettings" (
    "userId" UUID NOT NULL,
    "verifiedMembersCanView" BOOLEAN NOT NULL DEFAULT true,
    "showToRecommendedMatches" BOOLEAN NOT NULL DEFAULT true,
    "hideFromSearch" BOOLEAN NOT NULL DEFAULT false,
    "activityNotifications" BOOLEAN NOT NULL DEFAULT true,
    "importantAccountEmails" BOOLEAN NOT NULL DEFAULT true,
    "marketingUpdates" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "UserSettings_pkey" PRIMARY KEY ("userId")
);
ALTER TABLE "UserSettings"
ADD CONSTRAINT "UserSettings_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
