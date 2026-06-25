"use client";

import {
  approveSP,
  deleteSP,
  PengirimanFormState,
  rejectSP,
  revisiSP,
  SelesaiFormState,
  submitForApproval,
  tandaiSelesai,
  tandaiTerkirim,
} from "@/actions/surat-peringatan";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { MetodePengiriman, Role, StatusSP } from "@/generated/prisma/client";
import {
  Archive,
  CheckCircle,
  ImagePlus,
  Printer,
  RotateCcw,
  Send,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useActionState, useId, useRef, useState, useTransition } from "react";

type SP = {
  id: string;
  status: StatusSP;
  nasabahId: string;
  nomorSurat: string;
};

// ─── Wrapper ──────────────────────────────────────────────────────────────────

export function SPStatusActions({
  sp,
  userRole,
  defaultTanggalKirim,
}: {
  sp: SP;
  userRole: Role;
  defaultTanggalKirim: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Aksi</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <WorkflowSteps status={sp.status} />
        <div className="flex flex-wrap gap-2 pt-2 border-t">
          <ActionButtons
            sp={sp}
            userRole={userRole}
            defaultTanggalKirim={defaultTanggalKirim}
          />
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Alur visual ──────────────────────────────────────────────────────────────

const steps: { status: StatusSP; label: string }[] = [
  { status: "DRAFT", label: "Draft" },
  { status: "MENUNGGU_APPROVAL", label: "Approval" },
  { status: "DISETUJUI", label: "Disetujui" },
  { status: "TERKIRIM", label: "Terkirim" },
  { status: "SELESAI", label: "Selesai" },
];

const order: Record<StatusSP, number> = {
  DRAFT: 0,
  MENUNGGU_APPROVAL: 1,
  DISETUJUI: 2,
  DITOLAK: 2,
  TERKIRIM: 3,
  SELESAI: 4,
};

function WorkflowSteps({ status }: { status: StatusSP }) {
  const current = order[status];
  return (
    <div className="flex items-center gap-1">
      {steps.map((step, i) => {
        const stepOrder = order[step.status];
        const done = current > stepOrder;
        const active = current === stepOrder && status !== "DITOLAK";
        const rejected = status === "DITOLAK" && stepOrder === 2;
        return (
          <div key={step.status} className="flex items-center gap-1">
            <div
              className={`flex flex-col items-center gap-0.5 ${i > 0 ? "" : ""}`}
            >
              <div
                className={`size-2 rounded-full ${
                  rejected
                    ? "bg-destructive"
                    : done
                      ? "bg-primary"
                      : active
                        ? "bg-primary"
                        : "bg-muted-foreground/30"
                }`}
              />
              <span
                className={`text-xs ${active ? "font-medium" : "text-muted-foreground"}`}
              >
                {rejected && i === 2 ? "Ditolak" : step.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={`h-px w-8 mb-3 ${done || (active && i < 2) ? "bg-primary" : "bg-muted-foreground/20"}`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Action buttons per status ────────────────────────────────────────────────

function ActionButtons({
  sp,
  userRole,
  defaultTanggalKirim,
}: {
  sp: SP;
  userRole: Role;
  defaultTanggalKirim: string;
}) {
  const [pending, startTransition] = useTransition();
  const isAtasan = userRole === "ATASAN";

  switch (sp.status) {
    case "DRAFT":
      return (
        <>
          <Button
            disabled={pending}
            onClick={() => startTransition(() => submitForApproval(sp.id))}
          >
            <Send className="size-4" />
            Ajukan ke Atasan
          </Button>
          <DeleteButton sp={sp} />
        </>
      );

    case "MENUNGGU_APPROVAL":
      return (
        <>
          {isAtasan ? (
            <>
              <ApproveDialog spId={sp.id} />
              <RejectDialog spId={sp.id} />
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Menunggu persetujuan atasan.
            </p>
          )}
          {isAtasan && <DeleteButton sp={sp} />}
        </>
      );

    case "DISETUJUI":
      return (
        <>
          <Button variant="outline" asChild>
            <Link href={`/surat-peringatan/${sp.id}/cetak`} target="_blank">
              <Printer className="size-4" />
              Cetak Surat
            </Link>
          </Button>
          <PengirimanDialog
            spId={sp.id}
            defaultTanggalKirim={defaultTanggalKirim}
          />
          <DeleteButton sp={sp} />
        </>
      );

    case "DITOLAK":
      return (
        <>
          <Button
            variant="outline"
            disabled={pending}
            onClick={() => startTransition(() => revisiSP(sp.id))}
          >
            <RotateCcw className="size-4" />
            Revisi (Kembali ke Draft)
          </Button>
          <DeleteButton sp={sp} />
        </>
      );

    case "TERKIRIM":
      return (
        <>
          <Button variant="outline" asChild>
            <Link href={`/surat-peringatan/${sp.id}/cetak`} target="_blank">
              <Printer className="size-4" />
              Cetak Surat
            </Link>
          </Button>
          <SelesaiDialog spId={sp.id} />
        </>
      );

    case "SELESAI":
      return (
        <>
          <Button variant="outline" asChild>
            <Link href={`/surat-peringatan/${sp.id}/cetak`} target="_blank">
              <Printer className="size-4" />
              Cetak Surat
            </Link>
          </Button>
          <Button asChild>
            <Link href={`/surat-peringatan/${sp.id}/cetak`} target="_blank">
              <Archive className="size-4" />
              Arsip Surat
            </Link>
          </Button>
        </>
      );
  }
}

// ─── Sub-dialogs ──────────────────────────────────────────────────────────────

function ApproveDialog({ spId }: { spId: string }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [approvedBy, setApprovedBy] = useState("");
  const [catatan, setCatatan] = useState("");

  function handleApprove() {
    startTransition(async () => {
      await approveSP(spId, approvedBy, catatan);
      setOpen(false);
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <CheckCircle className="size-4" />
          Setujui
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Setujui Surat Peringatan</DialogTitle>
          <DialogDescription>
            Surat peringatan akan disetujui dan siap untuk dicetak dan dikirim.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="approvedBy">Nama Atasan *</Label>
            <Input
              id="approvedBy"
              value={approvedBy}
              onChange={(e) => setApprovedBy(e.target.value)}
              placeholder="Nama lengkap yang menyetujui"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="catatanApprove">Catatan (opsional)</Label>
            <Textarea
              id="catatanApprove"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Catatan persetujuan..."
              rows={2}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            disabled={pending || !approvedBy.trim()}
            onClick={handleApprove}
          >
            {pending ? "Menyimpan..." : "Konfirmasi Persetujuan"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function RejectDialog({ spId }: { spId: string }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [catatan, setCatatan] = useState("");

  function handleReject() {
    startTransition(async () => {
      await rejectSP(spId, catatan);
      setOpen(false);
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="destructive">
          <XCircle className="size-4" />
          Tolak
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tolak Surat Peringatan</DialogTitle>
          <DialogDescription>
            Surat peringatan akan dikembalikan ke pembuat untuk direvisi.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-1.5 py-2">
          <Label htmlFor="catatanTolak">Alasan Penolakan *</Label>
          <Textarea
            id="catatanTolak"
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            placeholder="Jelaskan alasan penolakan..."
            rows={3}
          />
        </div>
        <DialogFooter>
          <Button
            variant="destructive"
            disabled={pending || !catatan.trim()}
            onClick={handleReject}
          >
            {pending ? "Memproses..." : "Konfirmasi Penolakan"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ImageUploadField({ name, label }: { name: string; label: string }) {
  const [preview, setPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
  }

  function handleRemove() {
    setPreview(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="space-y-1.5">
      <Label htmlFor={inputId}>{label}</Label>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        name={name}
        accept="image/*"
        className="sr-only"
        onChange={handleChange}
      />
      {preview ? (
        <div className="relative w-full">
          <Image
            src={preview}
            alt="preview"
            width={400}
            height={200}
            className="w-full max-h-48 object-contain rounded-md border"
          />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute top-1 right-1 bg-background/80 rounded-full p-0.5 hover:bg-background"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed rounded-md cursor-pointer hover:bg-muted/50 transition-colors"
        >
          <ImagePlus className="size-6 text-muted-foreground mb-1" />
          <span className="text-xs text-muted-foreground">
            Klik untuk pilih gambar
          </span>
        </label>
      )}
    </div>
  );
}

function PengirimanDialog({
  spId,
  defaultTanggalKirim,
}: {
  spId: string;
  defaultTanggalKirim: string;
}) {
  const action = tandaiTerkirim.bind(null, spId);
  const [state, formAction, pending] = useActionState<
    PengirimanFormState,
    FormData
  >(action, {});
  const [metode, setMetode] = useState<MetodePengiriman | "">("");

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>
          <Send className="size-4" />
          Kirim Surat
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Tandai Surat Terkirim</DialogTitle>
          <DialogDescription>
            Masukkan informasi pengiriman surat peringatan kepada nasabah.
          </DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-3 py-2">
          {state.message && (
            <Alert variant="destructive">
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-1.5">
            <Label>Metode Pengiriman</Label>
            <Select
              name="metodePengiriman"
              onValueChange={(v) => setMetode(v as MetodePengiriman)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Pilih metode..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="POS">Pos / Ekspedisi</SelectItem>
                <SelectItem value="EMAIL">Email</SelectItem>
                <SelectItem value="LANGSUNG">Langsung / Tatap Muka</SelectItem>
              </SelectContent>
            </Select>
            {state.errors?.metodePengiriman && (
              <p className="text-sm text-destructive">
                {state.errors.metodePengiriman[0]}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tanggalKirim">Tanggal Kirim</Label>
            <Input
              id="tanggalKirim"
              name="tanggalKirim"
              type="date"
              defaultValue={defaultTanggalKirim}
            />
            {state.errors?.tanggalKirim && (
              <p className="text-sm text-destructive">
                {state.errors.tanggalKirim[0]}
              </p>
            )}
          </div>

          {metode === "POS" && (
            <div className="space-y-1.5">
              <Label htmlFor="noResi">
                No. Resi{" "}
                <span className="text-muted-foreground">(opsional)</span>
              </Label>
              <Input
                id="noResi"
                name="noResi"
                placeholder="Nomor resi pengiriman"
              />
            </div>
          )}

          <ImageUploadField name="buktiKirim" label="Bukti Kirim (opsional)" />

          <DialogFooter>
            <Button type="submit" disabled={pending}>
              {pending ? "Menyimpan..." : "Konfirmasi Pengiriman"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function SelesaiDialog({ spId }: { spId: string }) {
  const action = tandaiSelesai.bind(null, spId);
  const [state, formAction, pending] = useActionState<
    SelesaiFormState,
    FormData
  >(action, {});

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>
          <CheckCircle className="size-4" />
          Tandai Selesai
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Tandai Surat Selesai</DialogTitle>
          <DialogDescription>
            Upload bukti tanda terima dari nasabah sebagai konfirmasi penerimaan
            surat.
          </DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-3 py-2">
          {state.message && (
            <Alert variant="destructive">
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}

          <ImageUploadField
            name="buktiTandaTerima"
            label="Bukti Tanda Terima (opsional)"
          />

          <DialogFooter>
            <Button type="submit" disabled={pending}>
              {pending ? "Menyimpan..." : "Konfirmasi Selesai"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DeleteButton({ sp }: { sp: SP }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="ml-auto">
          <Trash2 className="size-4" />
          Hapus
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Hapus Surat Peringatan</DialogTitle>
          <DialogDescription>
            Surat peringatan ini akan dihapus permanen. Tindakan ini tidak dapat
            dibatalkan.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <form action={deleteSP.bind(null, sp.id, sp.nasabahId)}>
            <Button type="submit" variant="destructive">
              Ya, Hapus
            </Button>
          </form>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
