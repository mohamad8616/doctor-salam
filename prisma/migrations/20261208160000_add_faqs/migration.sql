-- CreateEnum
CREATE TYPE "FaqAudience" AS ENUM ('PATIENT', 'DOCTOR', 'GENERAL');

-- CreateTable
CREATE TABLE "faq" (
    "id" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "audience" "FaqAudience" NOT NULL DEFAULT 'PATIENT',
    "position" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "faq_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "faq_question_key" ON "faq"("question");

-- CreateIndex
CREATE INDEX "faq_published_audience_position_idx" ON "faq"("published", "audience", "position");

