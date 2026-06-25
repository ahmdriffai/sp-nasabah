import { Badge } from "@/components/ui/badge"
import { StatusSP } from "@/generated/prisma/client"

const config: Record<StatusSP, { label: string; variant: "default" | "secondary" | "outline" | "destructive" }> = {
  DRAFT:             { label: "Draft",              variant: "secondary" },
  MENUNGGU_APPROVAL: { label: "Menunggu Approval",  variant: "outline"   },
  DISETUJUI:         { label: "Disetujui",          variant: "default"   },
  DITOLAK:           { label: "Ditolak",            variant: "destructive" },
  TERKIRIM:          { label: "Terkirim",           variant: "default"   },
  SELESAI:           { label: "Selesai",            variant: "outline"   },
}

export function SPStatusBadge({ status }: { status: StatusSP }) {
  const { label, variant } = config[status]
  return <Badge variant={variant}>{label}</Badge>
}
