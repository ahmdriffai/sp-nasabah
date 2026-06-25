"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { Role } from "@/generated/prisma/client"

async function requireAtasan() {
  const session = await auth()
  if (session?.user.role !== "ATASAN") {
    throw new Error("Tidak diizinkan")
  }
}

const UserSchema = z.object({
  nama: z.string().min(1, "Nama wajib diisi"),
  email: z.string().email("Email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
  role: z.enum(["PETUGAS", "ATASAN"]),
})

export type UserFormState = {
  errors?: { nama?: string[]; email?: string[]; password?: string[]; role?: string[] }
  message?: string
}

export async function createUser(
  _prev: UserFormState,
  formData: FormData,
): Promise<UserFormState> {
  await requireAtasan()

  const result = UserSchema.safeParse({
    nama: formData.get("nama"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
  })

  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors }
  }

  const { nama, email, password, role } = result.data

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return { errors: { email: ["Email sudah terdaftar"] } }
  }

  const hashed = await bcrypt.hash(password, 12)
  await prisma.user.create({
    data: { nama, email, password: hashed, role: role as Role },
  })

  revalidatePath("/pengaturan")
  redirect("/pengaturan")
}

export async function toggleUserAktif(userId: string, aktif: boolean) {
  await requireAtasan()
  await prisma.user.update({ where: { id: userId }, data: { aktif } })
  revalidatePath("/pengaturan")
}

export async function deleteUser(userId: string) {
  await requireAtasan()
  await prisma.user.delete({ where: { id: userId } })
  revalidatePath("/pengaturan")
}
