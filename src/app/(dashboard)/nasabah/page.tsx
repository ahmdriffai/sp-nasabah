export const dynamic = "force-dynamic"

import Link from "next/link"
import { Plus, Search } from "lucide-react"
import { prisma } from "@/lib/prisma"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

export default async function NasabahPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams

  const nasabahList = await prisma.nasabah.findMany({
    where: q
      ? {
          OR: [
            { nama: { contains: q, mode: "insensitive" } },
            { nik: { contains: q } },
            { nomorRekening: { contains: q } },
          ],
        }
      : undefined,
    include: {
      _count: { select: { suratPeringatan: true } },
    },
    orderBy: { createdAt: "desc" },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Nasabah</h1>
          <p className="text-muted-foreground">
            {nasabahList.length} nasabah terdaftar
          </p>
        </div>
        <Button asChild>
          <Link href="/nasabah/baru">
            <Plus className="size-4" />
            Tambah Nasabah
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Search className="size-4 text-muted-foreground" />
            <form className="flex-1">
              <Input
                name="q"
                defaultValue={q}
                placeholder="Cari nama, NIK, atau nomor rekening..."
                className="border-0 shadow-none focus-visible:ring-0 px-0"
              />
            </form>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama</TableHead>
                <TableHead>NIK</TableHead>
                <TableHead>No. Rekening</TableHead>
                <TableHead>Kontak</TableHead>
                <TableHead className="text-center">Surat Peringatan</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {nasabahList.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-12 text-center text-muted-foreground">
                    {q ? `Tidak ada nasabah dengan kata kunci "${q}"` : "Belum ada nasabah terdaftar"}
                  </TableCell>
                </TableRow>
              )}
              {nasabahList.map((n) => (
                <TableRow key={n.id}>
                  <TableCell className="font-medium">{n.nama}</TableCell>
                  <TableCell className="font-mono text-sm">{n.nik}</TableCell>
                  <TableCell className="font-mono text-sm">{n.nomorRekening}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {n.email || n.telepon || "-"}
                  </TableCell>
                  <TableCell className="text-center">
                    {n._count.suratPeringatan > 0 ? (
                      <Badge variant="outline">{n._count.suratPeringatan} SP</Badge>
                    ) : (
                      <span className="text-muted-foreground text-sm">-</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/nasabah/${n.id}`}>Detail</Link>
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
