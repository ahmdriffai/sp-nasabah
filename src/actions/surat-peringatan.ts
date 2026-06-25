"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { saveUploadedImage } from "@/lib/upload"
import { JenisSP, MetodePengiriman } from "@/generated/prisma/client"

async function generateNomorSurat(jenis: JenisSP): Promise<string> {
  const now = new Date()
  const tahun = now.getFullYear()
  const bulan = String(now.getMonth() + 1).padStart(2, "0")
  const jenisNum = jenis === "SP1" ? "1" : jenis === "SP2" ? "2" : "3"

  const count = await prisma.suratPeringatan.count({
    where: {
      jenis,
      createdAt: {
        gte: new Date(tahun, now.getMonth(), 1),
        lt: new Date(tahun, now.getMonth() + 1, 1),
      },
    },
  })

  const urutan = String(count + 1).padStart(3, "0")
  return `SP${jenisNum}/${tahun}/${bulan}/${urutan}`
}

// ─── Create ──────────────────────────────────────────────────────────────────

const CreateSPSchema = z.object({
  nasabahId: z.string().min(1, "Nasabah wajib dipilih"),
  jenis: z.enum(["SP1", "SP2", "SP3"], { error: "Jenis SP wajib dipilih" }),
  alasan: z.string().min(10, "Alasan minimal 10 karakter"),
  tanggalSurat: z.string().min(1, "Tanggal surat wajib diisi"),
  tanggalJatuhTempo: z.string().min(1, "Tanggal jatuh tempo wajib diisi"),
  catatan: z.string().optional().or(z.literal("")),
})

export type SPFormState = {
  errors?: Record<string, string[]>
  message?: string
}

export async function createSP(
  _prev: SPFormState,
  formData: FormData
): Promise<SPFormState> {
  const raw = {
    nasabahId: formData.get("nasabahId"),
    jenis: formData.get("jenis"),
    alasan: formData.get("alasan"),
    tanggalSurat: formData.get("tanggalSurat"),
    tanggalJatuhTempo: formData.get("tanggalJatuhTempo"),
    catatan: formData.get("catatan"),
  }

  const parsed = CreateSPSchema.safeParse(raw)
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors }
  }

  const { nasabahId, jenis, alasan, tanggalSurat, tanggalJatuhTempo, catatan } = parsed.data
  const nomorSurat = await generateNomorSurat(jenis)

  await prisma.suratPeringatan.create({
    data: {
      nasabahId,
      hariKeterlambatan: 0,
      alasan,
      jenis,
      nomorSurat,
      tanggalSurat: new Date(tanggalSurat),
      tanggalJatuhTempo: new Date(tanggalJatuhTempo),
      catatan: catatan || null,
    },
  })

  revalidatePath("/surat-peringatan")
  revalidatePath(`/nasabah/${parsed.data.nasabahId}`)
  redirect("/surat-peringatan")
}

// ─── Workflow Actions ─────────────────────────────────────────────────────────

export async function submitForApproval(id: string) {
  await prisma.suratPeringatan.update({
    where: { id },
    data: { status: "MENUNGGU_APPROVAL" },
  })
  revalidatePath(`/surat-peringatan/${id}`)
}

export async function approveSP(id: string, approvedBy: string, catatan?: string) {
  await prisma.suratPeringatan.update({
    where: { id },
    data: {
      status: "DISETUJUI",
      approvedBy,
      approvedAt: new Date(),
      catatanApproval: catatan || null,
    },
  })
  revalidatePath(`/surat-peringatan/${id}`)
  revalidatePath("/surat-peringatan")
}

export async function rejectSP(id: string, catatan: string) {
  await prisma.suratPeringatan.update({
    where: { id },
    data: {
      status: "DITOLAK",
      catatanApproval: catatan,
    },
  })
  revalidatePath(`/surat-peringatan/${id}`)
  revalidatePath("/surat-peringatan")
}

export async function revisiSP(id: string) {
  await prisma.suratPeringatan.update({
    where: { id },
    data: { status: "DRAFT", catatanApproval: null },
  })
  revalidatePath(`/surat-peringatan/${id}`)
}

const PengirimanSchema = z.object({
  metodePengiriman: z.enum(["POS", "EMAIL", "LANGSUNG"]),
  tanggalKirim: z.string().min(1, "Tanggal kirim wajib diisi"),
  noResi: z.string().optional().or(z.literal("")),
})

export type PengirimanFormState = {
  errors?: Record<string, string[]>
  message?: string
}

export async function tandaiTerkirim(
  id: string,
  _prev: PengirimanFormState,
  formData: FormData
): Promise<PengirimanFormState> {
  const raw = {
    metodePengiriman: formData.get("metodePengiriman"),
    tanggalKirim: formData.get("tanggalKirim"),
    noResi: formData.get("noResi"),
  }

  const parsed = PengirimanSchema.safeParse(raw)
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors }
  }

  let buktiKirimUrl: string | null = null
  const buktiKirimFile = formData.get("buktiKirim")
  if (buktiKirimFile instanceof File && buktiKirimFile.size > 0) {
    try {
      buktiKirimUrl = await saveUploadedImage(buktiKirimFile, "bukti-kirim")
    } catch (err) {
      return { message: err instanceof Error ? err.message : "Gagal mengunggah bukti kirim." }
    }
  }

  await prisma.suratPeringatan.update({
    where: { id },
    data: {
      status: "TERKIRIM",
      metodePengiriman: parsed.data.metodePengiriman as MetodePengiriman,
      tanggalKirim: new Date(parsed.data.tanggalKirim),
      noResi: parsed.data.noResi || null,
      buktiKirim: buktiKirimUrl,
    },
  })

  revalidatePath(`/surat-peringatan/${id}`)
  revalidatePath("/surat-peringatan")
  redirect(`/surat-peringatan/${id}`)
}

export type SelesaiFormState = {
  errors?: Record<string, string[]>
  message?: string
}

export async function tandaiSelesai(
  id: string,
  _prev: SelesaiFormState,
  formData: FormData
): Promise<SelesaiFormState> {
  let buktiTandaTerimaUrl: string | null = null
  const buktiFile = formData.get("buktiTandaTerima")
  if (buktiFile instanceof File && buktiFile.size > 0) {
    try {
      buktiTandaTerimaUrl = await saveUploadedImage(buktiFile, "bukti-tanda-terima")
    } catch (err) {
      return { message: err instanceof Error ? err.message : "Gagal mengunggah bukti tanda terima." }
    }
  }

  await prisma.suratPeringatan.update({
    where: { id },
    data: { status: "SELESAI", buktiTandaTerima: buktiTandaTerimaUrl },
  })
  revalidatePath(`/surat-peringatan/${id}`)
  revalidatePath("/surat-peringatan")
  redirect(`/surat-peringatan/${id}`)
}

// ─── Delete ───────────────────────────────────────────────────────────────────

export async function deleteSP(id: string, nasabahId: string) {
  await prisma.suratPeringatan.delete({ where: { id } })
  revalidatePath("/surat-peringatan")
  revalidatePath(`/nasabah/${nasabahId}`)
  redirect("/surat-peringatan")
}
