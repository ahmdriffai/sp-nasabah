export const dynamic = "force-dynamic"

import Link from "next/link"
import { ChevronLeft } from "lucide-react"
import { prisma } from "@/lib/prisma"
import { Button } from "@/components/ui/button"
import { SPForm } from "@/components/surat-peringatan/sp-form"

export default async function SPBaruPage({
  searchParams,
}: {
  searchParams: Promise<{ nasabahId?: string }>
}) {
  const { nasabahId } = await searchParams

  const nasabahList = await prisma.nasabah.findMany({
    select: { id: true, nama: true, nomorRekening: true },
    orderBy: { nama: "asc" },
  })
  const defaultTanggal = new Date().toISOString().split("T")[0]

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/surat-peringatan">
            <ChevronLeft className="size-4" />
            Kembali
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Buat Surat Peringatan</h1>
          <p className="text-muted-foreground">Tambahkan surat peringatan untuk nasabah</p>
        </div>
      </div>

      <SPForm
        nasabahList={nasabahList}
        defaultNasabahId={nasabahId}
        defaultTanggal={defaultTanggal}
      />
    </div>
  )
}
