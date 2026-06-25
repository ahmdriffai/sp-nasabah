import { JenisSP } from "@/generated/prisma/client"

export function hitungJenisSP(hariKeterlambatan: number): JenisSP {
  if (hariKeterlambatan <= 30) return "SP1"
  if (hariKeterlambatan <= 60) return "SP2"
  return "SP3"
}
