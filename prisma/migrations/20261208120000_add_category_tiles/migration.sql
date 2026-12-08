-- AlterTable
ALTER TABLE "category" ADD COLUMN     "position" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "showOnHome" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "tint" TEXT;

