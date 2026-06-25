"use client"

import { useActionState } from "react"
import { Nasabah } from "@/generated/prisma/client"
import { createNasabah, updateNasabah, deleteNasabah, NasabahFormState } from "@/actions/nasabah"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export function NasabahForm({ nasabah }: { nasabah?: Nasabah }) {
  const action = nasabah
    ? updateNasabah.bind(null, nasabah.id)
    : createNasabah

  const [state, formAction, pending] = useActionState<NasabahFormState, FormData>(
    action,
    {}
  )

  return (
    <form action={formAction} className="space-y-4">
      {state.message && (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="nama">Nama Lengkap</Label>
        <Input
          id="nama"
          name="nama"
          defaultValue={nasabah?.nama}
          placeholder="Masukkan nama lengkap"
          aria-invalid={!!state.errors?.nama}
        />
        {state.errors?.nama && (
          <p className="text-sm text-destructive">{state.errors.nama[0]}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="nik">NIK (16 digit)</Label>
        <Input
          id="nik"
          name="nik"
          defaultValue={nasabah?.nik}
          placeholder="3201xxxxxxxxxxxx"
          maxLength={16}
          inputMode="numeric"
          aria-invalid={!!state.errors?.nik}
        />
        {state.errors?.nik && (
          <p className="text-sm text-destructive">{state.errors.nik[0]}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="nomorRekening">Nomor Rekening</Label>
        <Input
          id="nomorRekening"
          name="nomorRekening"
          defaultValue={nasabah?.nomorRekening}
          placeholder="Nomor rekening nasabah"
          aria-invalid={!!state.errors?.nomorRekening}
        />
        {state.errors?.nomorRekening && (
          <p className="text-sm text-destructive">{state.errors.nomorRekening[0]}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            defaultValue={nasabah?.email ?? ""}
            placeholder="email@contoh.com"
          />
          {state.errors?.email && (
            <p className="text-sm text-destructive">{state.errors.email[0]}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="telepon">Telepon</Label>
          <Input
            id="telepon"
            name="telepon"
            defaultValue={nasabah?.telepon ?? ""}
            placeholder="08xxxxxxxxxx"
            inputMode="tel"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="alamat">Alamat</Label>
        <Textarea
          id="alamat"
          name="alamat"
          defaultValue={nasabah?.alamat ?? ""}
          placeholder="Alamat lengkap nasabah"
          rows={3}
        />
      </div>

      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={pending} className="flex-1">
          {pending ? "Menyimpan..." : nasabah ? "Simpan Perubahan" : "Tambah Nasabah"}
        </Button>

        {nasabah && (
          <Dialog>
            <DialogTrigger asChild>
              <Button type="button" variant="destructive">Hapus</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Hapus Nasabah</DialogTitle>
                <DialogDescription>
                  Apakah Anda yakin ingin menghapus <strong>{nasabah.nama}</strong>? Semua
                  surat peringatan terkait akan ikut terhapus. Tindakan ini tidak dapat
                  dibatalkan.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <form action={deleteNasabah.bind(null, nasabah.id)}>
                  <Button type="submit" variant="destructive">Ya, Hapus</Button>
                </form>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </form>
  )
}
