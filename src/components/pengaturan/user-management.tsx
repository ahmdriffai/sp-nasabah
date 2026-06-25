"use client"

import { useActionState, useTransition, useState } from "react"
import { createUser, toggleUserAktif, deleteUser, type UserFormState } from "@/actions/user"
import { Role } from "@/generated/prisma/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { UserPlus, Trash2, Power } from "lucide-react"

type UserRow = {
  id: string
  nama: string
  email: string
  role: Role
  aktif: boolean
  createdAt: Date
}

const roleLabel: Record<Role, string> = {
  PETUGAS: "Petugas",
  ATASAN: "Atasan",
}

export function UserManagement({
  users,
  currentUserId,
}: {
  users: UserRow[]
  currentUserId: string
}) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">{users.length} pengguna terdaftar</p>
        <AddUserDialog />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Daftar Pengguna</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {users.map((user) => (
              <UserRow
                key={user.id}
                user={user}
                isSelf={user.id === currentUserId}
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function UserRow({ user, isSelf }: { user: UserRow; isSelf: boolean }) {
  const [pending, startTransition] = useTransition()

  return (
    <div className="flex items-center justify-between p-4">
      <div className="space-y-0.5">
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm">{user.nama}</span>
          <Badge variant={user.role === "ATASAN" ? "default" : "secondary"} className="text-xs">
            {roleLabel[user.role]}
          </Badge>
          {!user.aktif && (
            <Badge variant="outline" className="text-xs text-muted-foreground">Nonaktif</Badge>
          )}
          {isSelf && (
            <Badge variant="outline" className="text-xs">Anda</Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground">{user.email}</p>
      </div>

      {!isSelf && (
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={() => startTransition(() => toggleUserAktif(user.id, !user.aktif))}
          >
            <Power className="size-3.5" />
            {user.aktif ? "Nonaktifkan" : "Aktifkan"}
          </Button>
          <DeleteUserButton userId={user.id} nama={user.nama} />
        </div>
      )}
    </div>
  )
}

function DeleteUserButton({ userId, nama }: { userId: string; nama: string }) {
  const [open, setOpen] = useState(false)
  const [pending, startTransition] = useTransition()

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Trash2 className="size-3.5" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Hapus Pengguna</DialogTitle>
          <DialogDescription>
            Hapus akun <strong>{nama}</strong>? Tindakan ini tidak dapat dibatalkan.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Batal</Button>
          <Button
            variant="destructive"
            disabled={pending}
            onClick={() => startTransition(async () => { await deleteUser(userId); setOpen(false) })}
          >
            {pending ? "Menghapus..." : "Ya, Hapus"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function AddUserDialog() {
  const [open, setOpen] = useState(false)
  const [state, action, pending] = useActionState<UserFormState, FormData>(createUser, {})

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <UserPlus className="size-4" />
          Tambah Pengguna
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tambah Pengguna Baru</DialogTitle>
          <DialogDescription>
            Buat akun baru untuk petugas atau atasan.
          </DialogDescription>
        </DialogHeader>
        <form action={action} className="space-y-3 py-2">
          {state.message && (
            <Alert variant="destructive">
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="nama">Nama Lengkap</Label>
            <Input id="nama" name="nama" placeholder="Nama lengkap" required />
            {state.errors?.nama && <p className="text-sm text-destructive">{state.errors.nama[0]}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" placeholder="email@bank.co.id" required />
            {state.errors?.email && <p className="text-sm text-destructive">{state.errors.email[0]}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" placeholder="Min. 6 karakter" required />
            {state.errors?.password && <p className="text-sm text-destructive">{state.errors.password[0]}</p>}
          </div>
          <div className="space-y-1.5">
            <Label>Role</Label>
            <Select name="role" defaultValue="PETUGAS">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PETUGAS">Petugas</SelectItem>
                <SelectItem value="ATASAN">Atasan</SelectItem>
              </SelectContent>
            </Select>
            {state.errors?.role && <p className="text-sm text-destructive">{state.errors.role[0]}</p>}
          </div>
          <DialogFooter>
            <Button type="submit" disabled={pending}>
              {pending ? "Menyimpan..." : "Buat Akun"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
