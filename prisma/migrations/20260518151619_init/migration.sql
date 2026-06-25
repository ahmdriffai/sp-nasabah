-- CreateEnum
CREATE TYPE "JenisSP" AS ENUM ('SP1', 'SP2', 'SP3');

-- CreateEnum
CREATE TYPE "StatusSP" AS ENUM ('DRAFT', 'TERBIT', 'DIAKUI', 'SELESAI');

-- CreateTable
CREATE TABLE "nasabah" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "nik" TEXT NOT NULL,
    "nomorRekening" TEXT NOT NULL,
    "email" TEXT,
    "telepon" TEXT,
    "alamat" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "nasabah_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "surat_peringatan" (
    "id" TEXT NOT NULL,
    "nasabahId" TEXT NOT NULL,
    "jenis" "JenisSP" NOT NULL,
    "alasan" TEXT NOT NULL,
    "tanggalSurat" TIMESTAMP(3) NOT NULL,
    "tanggalJatuhTempo" TIMESTAMP(3) NOT NULL,
    "status" "StatusSP" NOT NULL DEFAULT 'DRAFT',
    "catatan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "surat_peringatan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "nasabah_nik_key" ON "nasabah"("nik");

-- CreateIndex
CREATE UNIQUE INDEX "nasabah_nomorRekening_key" ON "nasabah"("nomorRekening");

-- AddForeignKey
ALTER TABLE "surat_peringatan" ADD CONSTRAINT "surat_peringatan_nasabahId_fkey" FOREIGN KEY ("nasabahId") REFERENCES "nasabah"("id") ON DELETE CASCADE ON UPDATE CASCADE;
