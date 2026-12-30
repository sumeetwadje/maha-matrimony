CREATE TABLE "Conversation" (
    "id" UUID NOT NULL,
    "participant1Id" UUID NOT NULL,
    "participant2Id" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Conversation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Message" (
    "id" UUID NOT NULL,
    "conversationId" UUID NOT NULL,
    "senderProfileId" UUID NOT NULL,
    "body" TEXT NOT NULL,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Message_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Conversation_participant1Id_participant2Id_key"
ON "Conversation"("participant1Id", "participant2Id");
CREATE INDEX "Conversation_participant1Id_updatedAt_idx" ON "Conversation"("participant1Id", "updatedAt");
CREATE INDEX "Conversation_participant2Id_updatedAt_idx" ON "Conversation"("participant2Id", "updatedAt");
CREATE INDEX "Message_conversationId_createdAt_idx" ON "Message"("conversationId", "createdAt");
CREATE INDEX "Message_senderProfileId_createdAt_idx" ON "Message"("senderProfileId", "createdAt");
ALTER TABLE "Message"
ADD CONSTRAINT "Message_conversationId_fkey"
FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
