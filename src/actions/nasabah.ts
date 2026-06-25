"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { prisma } from "@/lib/prisma"

const NasabahSchema = z.object({
  nama: z.string().min(1, "Nama wajib diisi"),
  nik: z.string().length(16, "NIK harus 16 digit"),
  nomorRekening: z.string().min(1, "Nomor rekening wajib diisi"),
  email: z.string().email("Format email tidak valid").optional().or(z.literal("")),
  telepon: z.string().optional().or(z.literal("")),
  alamat: z.string().optional().or(z.literal("")),
})

export type NasabahFormState = {
  errors?: Record<string, string[]>
  message?: string
}

export async function createNasabah(
  _prev: NasabahFormState,
  formData: FormData
): Promise<NasabahFormState> {
  const raw = {
    nama: formData.get("nama") as string,
    nik: formData.get("nik") as string,
    nomorRekening: formData.get("nomorRekening") as string,
    email: formData.get("email") as string,
    telepon: formData.get("telepon") as string,
    alamat: formData.get("alamat") as string,
  }

  const parsed = NasabahSchema.safeParse(raw)
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors }
  }

  const { email, telepon, alamat, ...required } = parsed.data

  try {
    await prisma.nasabah.create({
      data: {
        ...required,
        email: email || null,
        telepon: telepon || null,
        alamat: alamat || null,
      },
    })
  } catch {
    return { message: "NIK atau nomor rekening sudah terdaftar." }
  }

  revalidatePath("/nasabah")
  redirect("/nasabah")
}

export async function updateNasabah(
  id: string,
  _prev: NasabahFormState,
  formData: FormData
): Promise<NasabahFormState> {
  const raw = {
    nama: formData.get("nama") as string,
    nik: formData.get("nik") as string,
    nomorRekening: formData.get("nomorRekening") as string,
    email: formData.get("email") as string,
    telepon: formData.get("telepon") as string,
    alamat: formData.get("alamat") as string,
  }

  const parsed = NasabahSchema.safeParse(raw)
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors }
  }

  const { email, telepon, alamat, ...required } = parsed.data

  try {
    await prisma.nasabah.update({
      where: { id },
      data: {
        ...required,
        email: email || null,
        telepon: telepon || null,
        alamat: alamat || null,
      },
    })
  } catch {
    return { message: "NIK atau nomor rekening sudah digunakan nasabah lain." }
  }

  revalidatePath("/nasabah")
  revalidatePath(`/nasabah/${id}`)
  redirect(`/nasabah/${id}`)
}

export async function deleteNasabah(id: string) {
  await prisma.nasabah.delete({ where: { id } })
  revalidatePath("/nasabah")
  redirect("/nasabah")
}
