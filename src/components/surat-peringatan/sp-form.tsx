"use client"

import { useActionState } from "react"
import { createSP, SPFormState } from "@/actions/surat-peringatan"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Card, CardContent } from "@/components/ui/card"

type NasabahOption = { id: string; nama: string; nomorRekening: string }

export function SPForm({
  nasabahList,
  defaultNasabahId,
  defaultTanggal,
}: {
  nasabahList: NasabahOption[]
  defaultNasabahId?: string
  defaultTanggal: string
}) {
  const [state, formAction, pending] = useActionState<SPFormState, FormData>(createSP, {})

  return (
    <Card>
      <CardContent className="pt-6">
        <form action={formAction} className="space-y-4">
          {state.message && (
            <Alert variant="destructive">
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="nasabahId">Nasabah</Label>
            <select
              id="nasabahId"
              name="nasabahId"
              defaultValue={defaultNasabahId ?? ""}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            >
              <option value="" disabled>Pilih nasabah...</option>
              {nasabahList.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.nama} — {n.nomorRekening}
                </option>
              ))}
            </select>
            {state.errors?.nasabahId && (
              <p className="text-sm text-destructive">{state.errors.nasabahId[0]}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="jenis">Jenis Surat Peringatan</Label>
            <select
              id="jenis"
              name="jenis"
              defaultValue=""
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            >
              <option value="" disabled>Pilih jenis SP...</option>
              <option value="SP1">SP 1 — Peringatan Pertama</option>
              <option value="SP2">SP 2 — Peringatan Kedua</option>
              <option value="SP3">SP 3 — Peringatan Terakhir</option>
            </select>
            {state.errors?.jenis && (
              <p className="text-sm text-destructive">{state.errors.jenis[0]}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="tanggalSurat">Tanggal Surat</Label>
              <Input
                id="tanggalSurat"
                name="tanggalSurat"
                type="date"
                defaultValue={defaultTanggal}
              />
              {state.errors?.tanggalSurat && (
                <p className="text-sm text-destructive">{state.errors.tanggalSurat[0]}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tanggalJatuhTempo">Jatuh Tempo Pembayaran</Label>
              <Input
                id="tanggalJatuhTempo"
                name="tanggalJatuhTempo"
                type="date"
                defaultValue={defaultTanggal}
              />
              {state.errors?.tanggalJatuhTempo && (
                <p className="text-sm text-destructive">{state.errors.tanggalJatuhTempo[0]}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="alasan">Alasan Pemberian SP</Label>
            <Textarea
              id="alasan"
              name="alasan"
              rows={4}
              placeholder="Jelaskan alasan pemberian surat peringatan ini..."
            />
            {state.errors?.alasan && (
              <p className="text-sm text-destructive">{state.errors.alasan[0]}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="catatan">
              Catatan <span className="text-muted-foreground">(opsional)</span>
            </Label>
            <Textarea id="catatan" name="catatan" rows={2} placeholder="Catatan tambahan..." />
          </div>

          <Button type="submit" disabled={pending} className="w-full">
            {pending ? "Menyimpan..." : "Buat Surat Peringatan (Draft)"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
