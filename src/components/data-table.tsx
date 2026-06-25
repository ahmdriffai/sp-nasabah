"use client"

import * as React from "react"
import Link from "next/link"
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import {
  CheckCircle2Icon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  ColumnsIcon,
  ExternalLinkIcon,
  LoaderIcon,
  PlusIcon,
  XCircleIcon,
} from "lucide-react"

import { z } from "zod"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export const schema = z.object({
  id: z.string(),
  nomorSurat: z.string(),
  nasabah: z.string(),
  nomorRekening: z.string(),
  jenis: z.enum(["SP1", "SP2", "SP3"]),
  status: z.enum(["DRAFT", "MENUNGGU_APPROVAL", "DISETUJUI", "DITOLAK", "TERKIRIM", "SELESAI"]),
  tanggalSurat: z.string(),
})

const statusConfig: Record<
  z.infer<typeof schema>["status"],
  { label: string; icon: React.ElementType; className: string }
> = {
  DRAFT:             { label: "Draft",             icon: LoaderIcon,      className: "text-muted-foreground" },
  MENUNGGU_APPROVAL: { label: "Menunggu Approval", icon: LoaderIcon,      className: "text-amber-600" },
  DISETUJUI:         { label: "Disetujui",         icon: CheckCircle2Icon,className: "text-blue-600" },
  DITOLAK:           { label: "Ditolak",           icon: XCircleIcon,     className: "text-destructive" },
  TERKIRIM:          { label: "Terkirim",          icon: CheckCircle2Icon,className: "text-indigo-600" },
  SELESAI:           { label: "Selesai",           icon: CheckCircle2Icon,className: "text-green-600 dark:text-green-400" },
}

const jenisConfig: Record<z.infer<typeof schema>["jenis"], string> = {
  SP1: "1–30 hari",
  SP2: "31–60 hari",
  SP3: ">60 hari",
}

const columns: ColumnDef<z.infer<typeof schema>>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <div className="flex items-center justify-center">
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      </div>
    ),
    cell: ({ row }) => (
      <div className="flex items-center justify-center">
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      </div>
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "nomorSurat",
    header: "Surat Peringatan",
    cell: ({ row }) => (
      <div className="min-w-0">
        <p className="truncate font-medium text-sm">{row.original.nasabah}</p>
        <p className="font-mono text-xs text-muted-foreground">{row.original.nomorSurat}</p>
      </div>
    ),
    enableHiding: false,
  },
  {
    accessorKey: "jenis",
    header: "Jenis",
    cell: ({ row }) => (
      <div className="flex flex-col gap-0.5">
        <Badge variant="outline" className="w-fit">
          {row.original.jenis}
        </Badge>
        <span className="text-xs text-muted-foreground">
          {jenisConfig[row.original.jenis]}
        </span>
      </div>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const cfg = statusConfig[row.original.status]
      return (
        <Badge variant="outline" className="flex w-fit gap-1 px-1.5 text-muted-foreground [&_svg]:size-3">
          <cfg.icon className={cfg.className} />
          {cfg.label}
        </Badge>
      )
    },
  },
  {
    accessorKey: "tanggalSurat",
    header: "Tgl. Surat",
    cell: ({ row }) => (
      <span className="text-sm whitespace-nowrap text-muted-foreground">
        {new Date(row.original.tanggalSurat).toLocaleDateString("id-ID", { dateStyle: "medium" })}
      </span>
    ),
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <Button variant="ghost" size="icon" className="size-8 text-muted-foreground" asChild>
        <Link href={`/surat-peringatan/${row.original.id}`}>
          <ExternalLinkIcon className="size-3.5" />
          <span className="sr-only">Lihat detail</span>
        </Link>
      </Button>
    ),
  },
]

export function DataTable({ data: initialData }: { data: z.infer<typeof schema>[] }) {
  const [data] = React.useState(() => initialData)
  const [rowSelection, setRowSelection] = React.useState({})
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })

  const table = useReactTable({
    data,
    columns,
    state: { sorting, columnVisibility, rowSelection, columnFilters, pagination },
    getRowId: (row) => row.id,
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  })

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center justify-between px-4 lg:px-6">
        <div className="flex items-center gap-2">
          <Label htmlFor="search-nasabah" className="sr-only">Cari nasabah</Label>
          <Input
            id="search-nasabah"
            placeholder="Cari nasabah..."
            className="h-8 w-48"
            value={(table.getColumn("nomorSurat")?.getFilterValue() as string) ?? ""}
            onChange={(e) => table.getColumn("nomorSurat")?.setFilterValue(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <ColumnsIcon />
                <span className="hidden lg:inline">Kolom</span>
                <ChevronDownIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              {table
                .getAllColumns()
                .filter((col) => typeof col.accessorFn !== "undefined" && col.getCanHide())
                .map((col) => (
                  <DropdownMenuCheckboxItem
                    key={col.id}
                    className="capitalize"
                    checked={col.getIsVisible()}
                    onCheckedChange={(val) => col.toggleVisibility(!!val)}
                  >
                    {col.id === "nomorSurat" ? "Surat / Nasabah" : col.id}
                  </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" size="sm" asChild>
            <Link href="/surat-peringatan/baru">
              <PlusIcon />
              <span className="hidden lg:inline">Buat SP</span>
            </Link>
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border mx-4 lg:mx-6">
        <Table>
          <TableHeader className="sticky top-0 z-10 bg-muted">
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((header) => (
                  <TableHead key={header.id} colSpan={header.colSpan}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                  Belum ada surat peringatan.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between px-4 lg:px-6">
        <div className="hidden flex-1 text-sm text-muted-foreground lg:flex">
          {table.getFilteredSelectedRowModel().rows.length} dari{" "}
          {table.getFilteredRowModel().rows.length} baris dipilih.
        </div>
        <div className="flex w-full items-center gap-6 lg:w-fit">
          <div className="hidden items-center gap-2 lg:flex">
            <Label htmlFor="rows-per-page" className="text-sm font-medium whitespace-nowrap">
              Baris per halaman
            </Label>
            <Select
              value={`${table.getState().pagination.pageSize}`}
              onValueChange={(v) => table.setPageSize(Number(v))}
            >
              <SelectTrigger className="w-16" id="rows-per-page">
                <SelectValue placeholder={table.getState().pagination.pageSize} />
              </SelectTrigger>
              <SelectContent side="top">
                {[10, 20, 30, 50].map((n) => (
                  <SelectItem key={n} value={`${n}`}>{n}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex w-fit items-center justify-center text-sm font-medium">
            Halaman {table.getState().pagination.pageIndex + 1} dari {table.getPageCount()}
          </div>
          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <Button variant="outline" className="hidden h-8 w-8 p-0 lg:flex"
              onClick={() => table.setPageIndex(0)} disabled={!table.getCanPreviousPage()}>
              <ChevronsLeftIcon /><span className="sr-only">Halaman pertama</span>
            </Button>
            <Button variant="outline" className="size-8" size="icon"
              onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
              <ChevronLeftIcon /><span className="sr-only">Halaman sebelumnya</span>
            </Button>
            <Button variant="outline" className="size-8" size="icon"
              onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
              <ChevronRightIcon /><span className="sr-only">Halaman berikutnya</span>
            </Button>
            <Button variant="outline" className="hidden size-8 lg:flex" size="icon"
              onClick={() => table.setPageIndex(table.getPageCount() - 1)} disabled={!table.getCanNextPage()}>
              <ChevronsRightIcon /><span className="sr-only">Halaman terakhir</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
