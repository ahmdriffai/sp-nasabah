import { mkdir, writeFile } from "fs/promises"
import path from "path"
import { randomUUID } from "crypto"

const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
const MAX_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB

export async function saveUploadedImage(file: File, folder: string): Promise<string> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Format file tidak didukung. Gunakan JPG, PNG, atau WebP.")
  }
  if (file.size > MAX_SIZE_BYTES) {
    throw new Error("Ukuran file maksimal 5 MB.")
  }

  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg"
  const filename = `${randomUUID()}.${ext}`
  const uploadDir = path.join(process.cwd(), "public", "uploads", folder)

  await mkdir(uploadDir, { recursive: true })
  await writeFile(path.join(uploadDir, filename), buffer)

  return `/uploads/${folder}/${filename}`
}
