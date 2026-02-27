import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import { compare } from "bcrypt";
import { loginSchema } from "@/lib/validations/auth"; // Importing your schema

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        // 1. Validate the input using your Zod Schema
        const parsedCredentials = loginSchema.safeParse(credentials);

        if (!parsedCredentials.success) {
          console.log("❌ Invalid Input Formats:", parsedCredentials.error.format());
          return null;
        }

        const { email, password } = parsedCredentials.data;

        // 2. Sync with Supabase: Find the user
        const user = await prisma.user.findUnique({ 
          where: { email: email.toLowerCase() } 
        });

        // 3. Security Check
        if (!user || !user.passwordHash) {
          console.log(`❌ User not found in Supabase: ${email}`);
          return null;
        }
        
        // 4. Password Check (Bcrypt)
        const isValid = await compare(password, user.passwordHash);
        
        if (!isValid) {
          console.log(`❌ Password mismatch for user: ${email}`);
          return null;
        }

        // 5. Success: Return user data to create the session
        return { 
          id: user.id, 
          email: user.email, 
          name: `${user.firstName} ${user.lastName}`, 
          role: user.role 
        };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
      }
      return session;
    }
  },
  pages: { 
    signIn: "/login" 
  },
  secret: process.env.NEXTAUTH_SECRET,
};