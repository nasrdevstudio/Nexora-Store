// eslint-disable-next-line @typescript-eslint/no-unused-vars
import NextAuth, { DefaultSession } from "next-auth"
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { JWT } from "next-auth/jwt"

export interface UserDataI {
  id?: string
  name: string
  email: string
  role: string
  phone?: string
}

declare module "next-auth" {
  interface User {
    id: string
    user: UserDataI
    token: string
  }

  interface Session {
    user?: UserDataI
    isExpired?: boolean
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    user?: UserDataI
    token?: string
    userId?: string
    tokenExp?: number
    isExpired?: boolean
  }
}
