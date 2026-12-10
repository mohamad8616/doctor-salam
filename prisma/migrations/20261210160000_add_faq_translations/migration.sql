-- The home page FAQ section can be read in Persian, English and Kurdish.
ALTER TABLE "faq" ADD COLUMN "questionEn" TEXT;
ALTER TABLE "faq" ADD COLUMN "answerEn" TEXT;
ALTER TABLE "faq" ADD COLUMN "questionCkb" TEXT;
ALTER TABLE "faq" ADD COLUMN "answerCkb" TEXT;
