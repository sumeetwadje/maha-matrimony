ALTER TABLE "Profile" ADD COLUMN "profileCode" TEXT;

UPDATE "Profile"
SET "profileCode" = 'VM-' || "User"."mobileNumber"
FROM "User"
WHERE "Profile"."userId" = "User"."id";

ALTER TABLE "Profile" ALTER COLUMN "profileCode" SET NOT NULL;
CREATE UNIQUE INDEX "Profile_profileCode_key" ON "Profile"("profileCode");
