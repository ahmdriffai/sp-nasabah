export const dynamic = "force-dynamic"

import { prisma } from "@/lib/prisma"
import { ChartAreaInteractive, type SpChartData } from "@/components/chart-area-interactive"
import { DataTable } from "@/components/data-table"
import { SectionCards } from "@/components/section-cards"

export default async function DashboardPage() {
  const [
    totalNasabah,
    totalSP,
    menungguApproval,
    terkirim,
    selesai,
    recentSP,
    allSP,
  ] = await Promise.all([
    prisma.nasabah.count(),
    prisma.suratPeringatan.count(),
    prisma.suratPeringatan.count({ where: { status: "MENUNGGU_APPROVAL" } }),
    prisma.suratPeringatan.count({ where: { status: "TERKIRIM" } }),
    prisma.suratPeringatan.count({ where: { status: "SELESAI" } }),
    prisma.suratPeringatan.findMany({
      take: 50,
      orderBy: { tanggalSurat: "desc" },
      include: { nasabah: { select: { nama: true, nomorRekening: true } } },
    }),
    prisma.suratPeringatan.findMany({
      select: { jenis: true, tanggalSurat: true },
      orderBy: { tanggalSurat: "asc" },
    }),
  ])

  // Build monthly chart data — last 12 months
  const chartData: SpChartData[] = buildMonthlyChart(allSP)

  const tableData = recentSP.map((sp) => ({
    id: sp.id,
    nomorSurat: sp.nomorSurat,
    nasabah: sp.nasabah.nama,
    nomorRekening: sp.nasabah.nomorRekening,
    jenis: sp.jenis as "SP1" | "SP2" | "SP3",
    status: sp.status as
      | "DRAFT"
      | "MENUNGGU_APPROVAL"
      | "DISETUJUI"
      | "DITOLAK"
      | "TERKIRIM"
      | "SELESAI",
    tanggalSurat: sp.tanggalSurat.toISOString(),
  }))

  return (
    <div className="@container/main flex flex-1 flex-col gap-2">
      <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
        <SectionCards
          stats={{ totalNasabah, totalSP, menungguApproval, terkirim, selesai }}
        />
        <div className="px-4 lg:px-6">
          <ChartAreaInteractive data={chartData} />
        </div>
        <DataTable data={tableData} />
      </div>
    </div>
  )
}

function buildMonthlyChart(
  spList: { jenis: string; tanggalSurat: Date }[]
): SpChartData[] {
  const now = new Date()
  const months: SpChartData[] = []

  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const label = d.toLocaleDateString("id-ID", { month: "short", year: "2-digit" })
    months.push({ date: label, sp1: 0, sp2: 0, sp3: 0 })
  }

  for (const sp of spList) {
    const d = sp.tanggalSurat
    const idx = months.findIndex((m) => {
      const ref = new Date(now.getFullYear(), now.getMonth() - (11 - months.indexOf(m)), 1)
      return d.getFullYear() === ref.getFullYear() && d.getMonth() === ref.getMonth()
    })
    if (idx === -1) continue
    if (sp.jenis === "SP1") months[idx].sp1++
    else if (sp.jenis === "SP2") months[idx].sp2++
    else if (sp.jenis === "SP3") months[idx].sp3++
  }

  return months
}
