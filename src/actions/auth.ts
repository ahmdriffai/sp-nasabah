"use server"

import { signIn, signOut } from "@/auth"
import { AuthError } from "next-auth"

export type LoginState = { error?: string }

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: "/dashboard",
    })
    return {}
  } catch (e) {
    if (e instanceof AuthError) {
      return { error: "Email atau password salah." }
    }
    throw e
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/login" })
}
