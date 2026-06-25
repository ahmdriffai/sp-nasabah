"use client"

import Link from "next/link"
import {
  AlertTriangleIcon,
  FileTextIcon,
  LayoutDashboardIcon,
  SettingsIcon,
  UsersIcon,
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Role } from "@/generated/prisma/client"

type UserInfo = { nama: string; email: string; role: Role }

export function AppSidebar({
  pendingCount = 0,
  user,
  ...props
}: {
  pendingCount?: number
  user: UserInfo
} & React.ComponentProps<typeof Sidebar>) {
  const navMain = [
    { title: "Dashboard",        url: "/dashboard",        icon: LayoutDashboardIcon },
    { title: "Nasabah",          url: "/nasabah",          icon: UsersIcon },
    {
      title: "Surat Peringatan",
      url: "/surat-peringatan",
      icon: FileTextIcon,
      badge: pendingCount > 0 ? pendingCount : undefined,
    },
  ]

  const navSecondary = user.role === "ATASAN"
    ? [{ title: "Pengaturan", url: "/pengaturan", icon: SettingsIcon }]
    : []

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild size="lg">
              <Link href="/dashboard">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <AlertTriangleIcon className="size-4" />
                </div>
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-semibold text-sm">SP Nasabah</span>
                  <span className="text-xs text-muted-foreground">BPR Bank Wonosobo</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={navMain} />
        {navSecondary.length > 0 && (
          <NavSecondary items={navSecondary} className="mt-auto" />
        )}
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
