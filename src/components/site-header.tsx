"use client"

import { usePathname } from "next/navigation"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbLink,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"

const routeTitles: Record<string, { label: string; parent?: string }> = {
  "/dashboard":              { label: "Dashboard" },
  "/nasabah":                { label: "Nasabah" },
  "/nasabah/baru":           { label: "Tambah Nasabah", parent: "/nasabah" },
  "/surat-peringatan":       { label: "Surat Peringatan" },
  "/surat-peringatan/baru":  { label: "Buat SP", parent: "/surat-peringatan" },
  "/pengaturan":             { label: "Pengaturan" },
}

function getTitle(pathname: string) {
  if (routeTitles[pathname]) return routeTitles[pathname]
  // detail pages like /nasabah/[id] or /surat-peringatan/[id]
  if (pathname.startsWith("/nasabah/"))
    return { label: "Detail Nasabah", parent: "/nasabah" }
  if (pathname.startsWith("/surat-peringatan/"))
    return { label: "Detail SP", parent: "/surat-peringatan" }
  return { label: "Dashboard" }
}

export function SiteHeader() {
  const pathname = usePathname()
  const { label, parent } = getTitle(pathname)

  return (
    <header className="group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 flex h-12 shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 data-[orientation=vertical]:h-4"
        />
        <Breadcrumb>
          <BreadcrumbList>
            {parent && (
              <>
                <BreadcrumbItem>
                  <BreadcrumbLink href={parent}>
                    {routeTitles[parent]?.label ?? parent}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </>
            )}
            <BreadcrumbItem>
              <BreadcrumbPage>{label}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    </header>
  )
}
