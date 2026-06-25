export const dynamic = "force-dynamic";

import { auth } from "@/auth";
import { SPStatusActions } from "@/components/surat-peringatan/sp-status-actions";
import { SPStatusBadge } from "@/components/surat-peringatan/sp-status-badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { prisma } from "@/lib/prisma";
import { ChevronLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

const metodePengirimanLabel = {
  POS: "Pos / Ekspedisi",
  EMAIL: "Email",
  LANGSUNG: "Langsung / Tatap Muka",
};

export default async function SPDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const userRole = session?.user.role ?? "PETUGAS";

  const sp = await prisma.suratPeringatan.findUnique({
    where: { id },
    include: { nasabah: true },
  });

  if (!sp) notFound();

  const defaultTanggalKirim = new Date().toISOString().split("T")[0];

  return (
    <div className="mx-auto w-full space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/surat-peringatan">
            <ChevronLeft className="size-4" />
            Kembali
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight">
              Surat Peringatan
            </h1>
            <Badge>{sp.jenis}</Badge>
          </div>
          <p className="text-muted-foreground font-mono text-sm">
            {sp.nomorSurat}
          </p>
        </div>
        <SPStatusBadge status={sp.status} />
      </div>

      {/* Catatan penolakan */}
      {sp.status === "DITOLAK" && sp.catatanApproval && (
        <Alert variant="destructive">
          <AlertDescription>
            <span className="font-medium">Alasan Penolakan:</span>{" "}
            {sp.catatanApproval}
          </AlertDescription>
        </Alert>
      )}

      {/* Detail surat */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Detail Surat</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-1">
            <span className="text-muted-foreground">Nasabah</span>
            <Link
              href={`/nasabah/${sp.nasabahId}`}
              className="font-medium hover:underline"
            >
              {sp.nasabah.nama}
            </Link>
          </div>
          <Separator />
          <div className="grid grid-cols-2 gap-1">
            <span className="text-muted-foreground">No. Rekening</span>
            <span className="font-mono">{sp.nasabah.nomorRekening}</span>
          </div>
          <Separator />
          <div className="grid grid-cols-2 gap-1">
            <span className="text-muted-foreground">Jenis SP</span>
            <Badge className="w-fit">{sp.jenis}</Badge>
          </div>
          <Separator />
          <div className="grid grid-cols-2 gap-1">
            <span className="text-muted-foreground">Tanggal Surat</span>
            <span>
              {sp.tanggalSurat.toLocaleDateString("id-ID", {
                dateStyle: "long",
              })}
            </span>
          </div>
          <Separator />
          <div className="grid grid-cols-2 gap-1">
            <span className="text-muted-foreground">Jatuh Tempo</span>
            <span>
              {sp.tanggalJatuhTempo.toLocaleDateString("id-ID", {
                dateStyle: "long",
              })}
            </span>
          </div>
          <Separator />
          <div className="space-y-1">
            <span className="text-muted-foreground">Alasan</span>
            <p className="leading-relaxed">{sp.alasan}</p>
          </div>
          {sp.catatan && (
            <>
              <Separator />
              <div className="space-y-1">
                <span className="text-muted-foreground">Catatan</span>
                <p className="leading-relaxed">{sp.catatan}</p>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Info Approval */}
      {(sp.status === "DISETUJUI" ||
        sp.status === "TERKIRIM" ||
        sp.status === "SELESAI") &&
        sp.approvedBy && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Approval</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-1">
                <span className="text-muted-foreground">Disetujui oleh</span>
                <span className="font-medium">{sp.approvedBy}</span>
              </div>
              {sp.approvedAt && (
                <>
                  <Separator />
                  <div className="grid grid-cols-2 gap-1">
                    <span className="text-muted-foreground">
                      Tanggal Persetujuan
                    </span>
                    <span>
                      {sp.approvedAt.toLocaleDateString("id-ID", {
                        dateStyle: "long",
                      })}
                    </span>
                  </div>
                </>
              )}
              {sp.catatanApproval && (
                <>
                  <Separator />
                  <div className="space-y-1">
                    <span className="text-muted-foreground">
                      Catatan Approval
                    </span>
                    <p className="leading-relaxed">{sp.catatanApproval}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        )}

      {/* Info Pengiriman */}
      {(sp.status === "TERKIRIM" || sp.status === "SELESAI") &&
        sp.tanggalKirim && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Pengiriman</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-1">
                <span className="text-muted-foreground">Metode</span>
                <span>
                  {sp.metodePengiriman
                    ? metodePengirimanLabel[sp.metodePengiriman]
                    : "-"}
                </span>
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-1">
                <span className="text-muted-foreground">Tanggal Kirim</span>
                <span>
                  {sp.tanggalKirim.toLocaleDateString("id-ID", {
                    dateStyle: "long",
                  })}
                </span>
              </div>
              {sp.noResi && (
                <>
                  <Separator />
                  <div className="grid grid-cols-2 gap-1">
                    <span className="text-muted-foreground">No. Resi</span>
                    <span className="font-mono">{sp.noResi}</span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        )}

      {/* Bukti Pengiriman */}
      {(sp.buktiKirim || sp.buktiTandaTerima) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Bukti Pengiriman</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            {sp.buktiKirim && (
              <div className="space-y-1.5">
                <span className="text-muted-foreground text-sm">
                  Bukti Kirim
                </span>
                <a
                  href={sp.buktiKirim}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Image
                    src={sp.buktiKirim}
                    alt="Bukti Kirim"
                    width={600}
                    height={400}
                    className="mt-1 max-h-64 w-full rounded-md border object-contain"
                  />
                </a>
              </div>
            )}
            {sp.buktiTandaTerima && (
              <div className="space-y-1.5">
                <span className="text-muted-foreground text-sm">
                  Bukti Tanda Terima
                </span>
                <a
                  href={sp.buktiTandaTerima}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Image
                    src={sp.buktiTandaTerima}
                    alt="Bukti Tanda Terima"
                    width={600}
                    height={400}
                    className="mt-1 max-h-64 w-full rounded-md border object-contain"
                  />
                </a>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Aksi workflow */}
      <SPStatusActions
        sp={{
          id: sp.id,
          status: sp.status,
          nasabahId: sp.nasabahId,
          nomorSurat: sp.nomorSurat,
        }}
        userRole={userRole}
        defaultTanggalKirim={defaultTanggalKirim}
      />
    </div>
  );
}
