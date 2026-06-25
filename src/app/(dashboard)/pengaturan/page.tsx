export const dynamic = "force-dynamic"

import { redirect } from "next/navigation"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { UserManagement } from "@/components/pengaturan/user-management"

export default async function PengaturanPage() {
  const session = await auth()
  if (session?.user.role !== "ATASAN") redirect("/dashboard")

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true, nama: true, email: true, role: true, aktif: true, createdAt: true },
  })

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Pengaturan</h1>
        <p className="text-muted-foreground">Kelola akun pengguna sistem</p>
      </div>
      <UserManagement users={users} currentUserId={session.user.id} />
    </div>
  )
}
