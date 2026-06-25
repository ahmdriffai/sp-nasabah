export const dynamic = "force-dynamic"

import Link from "next/link"
import { Plus } from "lucide-react"
import { prisma } from "@/lib/prisma"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent } from "@/components/ui/card"
import { SPStatusBadge } from "@/components/surat-peringatan/sp-status-badge"

export default async function SuratPeringatanPage() {
  const spList = await prisma.suratPeringatan.findMany({
    include: { nasabah: { select: { nama: true, nomorRekening: true } } },
    orderBy: { tanggalSurat: "desc" },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Surat Peringatan</h1>
          <p className="text-muted-foreground">{spList.length} surat peringatan</p>
        </div>
        <Button asChild>
          <Link href="/surat-peringatan/baru">
            <Plus className="size-4" />
            Buat SP
          </Link>
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nasabah</TableHead>
                <TableHead>Jenis</TableHead>
                <TableHead>Alasan</TableHead>
                <TableHead>Tgl. Surat</TableHead>
                <TableHead>Jatuh Tempo</TableHead>
                <TableHead>Status</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {spList.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="py-12 text-center text-muted-foreground">
                    Belum ada surat peringatan
                  </TableCell>
                </TableRow>
              )}
              {spList.map((sp) => (
                <TableRow key={sp.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{sp.nasabah.nama}</p>
                      <p className="text-xs text-muted-foreground font-mono">
                        {sp.nasabah.nomorRekening}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge>{sp.jenis}</Badge>
                  </TableCell>
                  <TableCell className="max-w-[220px]">
                    <p className="truncate text-sm">{sp.alasan}</p>
                  </TableCell>
                  <TableCell className="text-sm whitespace-nowrap">
                    {sp.tanggalSurat.toLocaleDateString("id-ID")}
                  </TableCell>
                  <TableCell className="text-sm whitespace-nowrap">
                    {sp.tanggalJatuhTempo.toLocaleDateString("id-ID")}
                  </TableCell>
                  <TableCell>
                    <SPStatusBadge status={sp.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/surat-peringatan/${sp.id}`}>Detail</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
