-- AlterTable
ALTER TABLE "Blog" ADD COLUMN     "coverImage" TEXT;

-- AlterTable
ALTER TABLE "facility" ADD COLUMN     "image" TEXT;

-- CreateTable
CREATE TABLE "media_folder" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "media_folder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media_file" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "pathname" TEXT NOT NULL,
    "contentType" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "alt" TEXT,
    "folderId" TEXT,
    "uploadedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "media_file_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "media_folder_slug_key" ON "media_folder"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "media_file_url_key" ON "media_file"("url");

-- CreateIndex
CREATE UNIQUE INDEX "media_file_pathname_key" ON "media_file"("pathname");

-- CreateIndex
CREATE INDEX "media_file_folderId_createdAt_idx" ON "media_file"("folderId", "createdAt");

-- CreateIndex
CREATE INDEX "media_file_createdAt_idx" ON "media_file"("createdAt");

-- AddForeignKey
ALTER TABLE "media_file" ADD CONSTRAINT "media_file_folderId_fkey" FOREIGN KEY ("folderId") REFERENCES "media_folder"("id") ON DELETE SET NULL ON UPDATE CASCADE;

