import Link from "next/link"
import { AlertTriangleIcon, CheckCircleIcon, FileTextIcon, UsersIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

type Stats = {
  totalNasabah: number
  totalSP: number
  menungguApproval: number
  terkirim: number
  selesai: number
}

export function SectionCards({ stats }: { stats: Stats }) {
  const cards = [
    {
      title: "Total Nasabah",
      value: stats.totalNasabah,
      icon: UsersIcon,
      description: "Nasabah terdaftar",
      href: "/nasabah",
      badge: null,
    },
    {
      title: "Total SP Diterbitkan",
      value: stats.totalSP,
      icon: FileTextIcon,
      description: "Semua surat peringatan",
      href: "/surat-peringatan",
      badge: null,
    },
    {
      title: "Menunggu Approval",
      value: stats.menungguApproval,
      icon: AlertTriangleIcon,
      description: "Perlu persetujuan atasan",
      href: "/surat-peringatan",
      badge: stats.menungguApproval > 0 ? "Perlu Tindakan" : null,
      badgeVariant: "destructive" as const,
    },
    {
      title: "SP Selesai",
      value: stats.selesai,
      icon: CheckCircleIcon,
      description: `${stats.terkirim} sedang dikirim`,
      href: "/surat-peringatan",
      badge: null,
    },
  ]

  return (
    <div className="*:data-[slot=card]:shadow-xs @xl/main:grid-cols-2 @5xl/main:grid-cols-4 grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card lg:px-6">
      {cards.map((card) => (
        <Link key={card.title} href={card.href}>
          <Card className="@container/card hover:shadow-md transition-shadow">
            <CardHeader className="relative">
              <CardDescription className="flex items-center gap-1.5">
                <card.icon className="size-3.5" />
                {card.title}
              </CardDescription>
              <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
                {card.value}
              </CardTitle>
              {card.badge && (
                <div className="absolute right-4 top-4">
                  <Badge variant={card.badgeVariant ?? "outline"} className="text-xs">
                    {card.badge}
                  </Badge>
                </div>
              )}
            </CardHeader>
            <CardFooter className="text-sm text-muted-foreground">
              {card.description}
            </CardFooter>
          </Card>
        </Link>
      ))}
    </div>
  )
}
