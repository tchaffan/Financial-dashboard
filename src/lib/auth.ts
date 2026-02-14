import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";

// Generate a default secret if not provided
const authSecret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "development-secret-change-in-production";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
  ],
  secret: authSecret,
  callbacks: {
    async signIn({ user, account, profile }) {
      if (!user.email) return false;

      try {
        const db = await getDb();
        // Check if user exists
        const existingUser = await db
          .select()
          .from(users)
          .where(eq(users.email, user.email))
          .limit(1);

        if (existingUser.length === 0) {
          // Create new user
          await db.insert(users).values({
            id: user.id || crypto.randomUUID(),
            email: user.email,
            name: user.name || "User",
            avatar: user.image || null,
            lastLoginAt: new Date(),
          });
        } else {
          // Update last login
          await db
            .update(users)
            .set({
              lastLoginAt: new Date(),
              updatedAt: new Date(),
            })
            .where(eq(users.email, user.email));
        }

        return true;
      } catch (error) {
        console.error("Error during sign in:", error);
        return false;
      }
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/auth/signin",
  },
  session: {
    strategy: "jwt",
  },
});
