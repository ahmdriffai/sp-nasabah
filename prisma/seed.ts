import "dotenv/config"
import { Pool } from "pg"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "../src/generated/prisma/client"
import bcrypt from "bcryptjs"

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  const hashedPassword = await bcrypt.hash("password123", 12)

  await prisma.user.upsert({
    where: { email: "atasan@bank.co.id" },
    update: {},
    create: {
      nama: "Kepala Cabang",
      email: "atasan@bank.co.id",
      password: hashedPassword,
      role: "ATASAN",
    },
  })

  await prisma.user.upsert({
    where: { email: "petugas@bank.co.id" },
    update: {},
    create: {
      nama: "Petugas SP",
      email: "petugas@bank.co.id",
      password: hashedPassword,
      role: "PETUGAS",
    },
  })

  console.log("Seed selesai.")
  console.log("  ATASAN  : atasan@bank.co.id  / password123")
  console.log("  PETUGAS : petugas@bank.co.id / password123")
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
