import { NextAuthOptions } from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { jwtDecode } from "jwt-decode"
import { DecodedTokenI } from "@/interfaces/decodedtoken"
import { UserDataI } from "@/interfaces/next-auth.d"
import { getAuthSecret } from "@/lib/env"
import { routemisrRequest, RouteMisrApiError } from "@/lib/routemisr-client"
import { loginSchema } from "@/schema/auth.schema"

interface SignInResponse {
  message: string
  user: UserDataI
  token: string
}

export const authOptions: NextAuthOptions = {
  secret: getAuthSecret(),
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60,
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const parsed = loginSchema.safeParse({
          email: credentials?.email ?? "",
          password: credentials?.password ?? "",
        })

        if (!parsed.success) {
          throw new Error(parsed.error.issues[0]?.message || "Invalid credentials")
        }

        try {
          const data = await routemisrRequest<SignInResponse>("/auth/signin", {
            method: "POST",
            body: parsed.data,
          })

          if (data.message !== "success" || !data.token || !data.user) {
            throw new Error("Invalid email or password")
          }

          const decodedToken = jwtDecode<DecodedTokenI>(data.token)
          return {
            id: decodedToken.id,
            user: {
              ...data.user,
              id: decodedToken.id,
            },
            token: data.token,
          }
        } catch (error) {
          if (error instanceof RouteMisrApiError) {
            throw new Error(error.message || "Invalid email or password")
          }
          if (error instanceof Error) {
            throw error
          }
          throw new Error("Unable to sign in right now. Please try again.")
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.user = user.user
        token.token = user.token
        token.userId = user.id
        token.isExpired = false
        try {
          const decoded = jwtDecode<DecodedTokenI>(user.token)
          token.tokenExp = decoded.exp
        } catch {
          token.tokenExp = undefined
        }
      }

      if (trigger === "update" && session && typeof session === "object") {
        const sessionObj = session as { user?: Partial<UserDataI> }
        if (sessionObj.user && token.user) {
          token.user = {
            ...token.user,
            ...(typeof sessionObj.user.name === "string"
              ? { name: sessionObj.user.name }
              : {}),
            ...(typeof sessionObj.user.email === "string"
              ? { email: sessionObj.user.email }
              : {}),
            ...(typeof sessionObj.user.phone === "string"
              ? { phone: sessionObj.user.phone }
              : {}),
          }
        }
      }

      if (
        typeof token.tokenExp === "number" &&
        Date.now() >= token.tokenExp * 1000
      ) {
        token.token = undefined
        token.isExpired = true
      }

      return token
    },

    async session({ session, token }) {
      const expired =
        Boolean(token?.isExpired) ||
        !token?.token ||
        (typeof token?.tokenExp === "number" && Date.now() >= token.tokenExp * 1000)

      if (expired || !token?.user) {
        session.user = undefined
        session.isExpired = true
        session.expires = new Date(0).toISOString()
        return session
      }

      session.user = {
        ...token.user,
        id: token.userId || token.user.id,
      }
      session.isExpired = false
      // Raw RouteMisr JWT (token.token) is intentionally NEVER attached to client session.
      return session
    },
  },
}
