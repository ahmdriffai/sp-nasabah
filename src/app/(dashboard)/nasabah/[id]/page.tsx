import { NasabahForm } from "@/components/nasabah/nasabah-form";
import { SPStatusBadge } from "@/components/surat-peringatan/sp-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { prisma } from "@/lib/prisma";
import { ChevronLeft, FileText, Plus } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function NasabahDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const nasabah = await prisma.nasabah.findUnique({
    where: { id },
    include: {
      suratPeringatan: { orderBy: { tanggalSurat: "desc" } },
    },
  });

  if (!nasabah) notFound();

  return (
    <div className="mx-auto w-full space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/nasabah">
            <ChevronLeft className="size-4" />
            Kembali
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">{nasabah.nama}</h1>
          <p className="text-muted-foreground font-mono text-sm">
            {nasabah.nomorRekening}
          </p>
        </div>
        <Button asChild>
          <Link href={`/surat-peringatan/baru?nasabahId=${nasabah.id}`}>
            <Plus className="size-4" />
            Buat SP
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Data Nasabah</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-1">
              <span className="text-muted-foreground">NIK</span>
              <span className="font-mono">{nasabah.nik}</span>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-1">
              <span className="text-muted-foreground">No. Rekening</span>
              <span className="font-mono">{nasabah.nomorRekening}</span>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-1">
              <span className="text-muted-foreground">Email</span>
              <span>{nasabah.email || "-"}</span>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-1">
              <span className="text-muted-foreground">Telepon</span>
              <span>{nasabah.telepon || "-"}</span>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-1">
              <span className="text-muted-foreground">Alamat</span>
              <span>{nasabah.alamat || "-"}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Edit Data</CardTitle>
          </CardHeader>
          <CardContent>
            <NasabahForm nasabah={nasabah} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">
              Riwayat Surat Peringatan
            </CardTitle>
            <Badge variant="outline">{nasabah.suratPeringatan.length} SP</Badge>
          </div>
        </CardHeader>
        <CardContent>
          {nasabah.suratPeringatan.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              <FileText className="mx-auto mb-2 size-8 opacity-40" />
              <p>Belum ada surat peringatan</p>
            </div>
          ) : (
            <div className="space-y-3">
              {nasabah.suratPeringatan.map((sp) => (
                <div
                  key={sp.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge>{sp.jenis}</Badge>
                      <SPStatusBadge status={sp.status} />
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-1">
                      {sp.alasan}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {sp.tanggalSurat.toLocaleDateString("id-ID", {
                        dateStyle: "long",
                      })}
                    </p>
                  </div>
                  <Button variant="ghost" size="sm" asChild>
                    <Link href={`/surat-peringatan/${sp.id}`}>Lihat</Link>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
