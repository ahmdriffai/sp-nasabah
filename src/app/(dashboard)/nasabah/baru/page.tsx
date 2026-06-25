import { NasabahForm } from "@/components/nasabah/nasabah-form";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";

export default function NasabahBaruPage() {
  return (
    <div className="mx-auto w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/nasabah">
            <ChevronLeft className="size-4" />
            Kembali
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tambah Nasabah</h1>
          <p className="text-muted-foreground">
            Daftarkan nasabah baru ke sistem
          </p>
        </div>
      </div>

      <NasabahForm />
    </div>
  );
}
