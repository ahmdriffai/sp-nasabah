/*
  Warnings:

  - The values [TERBIT,DIAKUI] on the enum `StatusSP` will be removed. If these variants are still used in the database, this will fail.
  - A unique constraint covering the columns `[nomorSurat]` on the table `surat_peringatan` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `hariKeterlambatan` to the `surat_peringatan` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nomorSurat` to the `surat_peringatan` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "MetodePengiriman" AS ENUM ('POS', 'EMAIL', 'LANGSUNG');

-- AlterEnum
BEGIN;
CREATE TYPE "StatusSP_new" AS ENUM ('DRAFT', 'MENUNGGU_APPROVAL', 'DISETUJUI', 'DITOLAK', 'TERKIRIM', 'SELESAI');
ALTER TABLE "public"."surat_peringatan" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "surat_peringatan" ALTER COLUMN "status" TYPE "StatusSP_new" USING ("status"::text::"StatusSP_new");
ALTER TYPE "StatusSP" RENAME TO "StatusSP_old";
ALTER TYPE "StatusSP_new" RENAME TO "StatusSP";
DROP TYPE "public"."StatusSP_old";
ALTER TABLE "surat_peringatan" ALTER COLUMN "status" SET DEFAULT 'DRAFT';
COMMIT;

-- AlterTable
ALTER TABLE "surat_peringatan" ADD COLUMN     "approvedAt" TIMESTAMP(3),
ADD COLUMN     "approvedBy" TEXT,
ADD COLUMN     "catatanApproval" TEXT,
ADD COLUMN     "hariKeterlambatan" INTEGER NOT NULL,
ADD COLUMN     "metodePengiriman" "MetodePengiriman",
ADD COLUMN     "noResi" TEXT,
ADD COLUMN     "nomorSurat" TEXT NOT NULL,
ADD COLUMN     "tanggalKirim" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "surat_peringatan_nomorSurat_key" ON "surat_peringatan"("nomorSurat");
