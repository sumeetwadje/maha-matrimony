CREATE TABLE "ProfileAction" (
    "id" UUID NOT NULL,
    "actorId" UUID NOT NULL,
    "targetId" UUID NOT NULL,
    "type" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ProfileAction_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ProfileAction_actorId_targetId_type_key"
ON "ProfileAction"("actorId", "targetId", "type");
CREATE INDEX "ProfileAction_actorId_type_idx" ON "ProfileAction"("actorId", "type");
CREATE INDEX "ProfileAction_targetId_type_idx" ON "ProfileAction"("targetId", "type");
