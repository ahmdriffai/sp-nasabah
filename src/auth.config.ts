import type { NextAuthConfig } from "next-auth"
import type { Role } from "@/generated/prisma/client"

declare module "next-auth" {
  interface Session {
    user: { id: string; nama: string; role: Role } & import("next-auth").DefaultSession["user"]
  }
}

export const authConfig = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user
      const isAuthPage = nextUrl.pathname.startsWith("/login")
      if (isAuthPage) {
        if (isLoggedIn) return Response.redirect(new URL("/dashboard", nextUrl))
        return true
      }
      if (!isLoggedIn) return false
      return true
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id!
        token.nama = (user as any).nama
        token.role = (user as any).role
      }
      return token
    },
    session({ session, token }) {
      session.user.id = token.id as string
      session.user.nama = token.nama as string
      session.user.role = token.role as Role
      return session
    },
  },
  providers: [],
} satisfies NextAuthConfig
