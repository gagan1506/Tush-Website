import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { authConfig } from "@/auth.config";
import { prisma } from "@/lib/db";
import { isWhitelistedAdmin } from "@/lib/auth/admin-emails";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user }) {
      // `user` is only present on the sign-in request.
      if (user?.id) {
        let role = (user as { role?: "ADMIN" | "CUSTOMER" }).role ?? "CUSTOMER";
        if (isWhitelistedAdmin(user.email) && role !== "ADMIN") {
          await prisma.user.update({ where: { id: user.id }, data: { role: "ADMIN" } });
          role = "ADMIN";
        }
        token.uid = user.id;
        token.role = role;
      }
      return token;
    },
  },
  events: {
    async createUser({ user }) {
      if (user.id && isWhitelistedAdmin(user.email)) {
        await prisma.user.update({ where: { id: user.id }, data: { role: "ADMIN" } });
      }
    },
  },
});
