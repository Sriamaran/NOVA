import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

import { prisma } from "./prisma";

export const authOptions: NextAuthOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID || "",
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
            authorization: {
                params: {
                    prompt: "select_account"
                }
            }
        }),
    ],
    callbacks: {
        async signIn({ user, profile }) {
            if (user.email) {
                const allowedDomain = process.env.ADMIN_DOMAIN || "nova.internal";
                const isSuperAdmin = user.email.endsWith(`@${allowedDomain}`) || user.email === process.env.SUPER_ADMIN_EMAIL;

                await prisma.user.upsert({
                    where: { email: user.email },
                    update: {
                        name: user.name,
                        image: user.image,
                        role: isSuperAdmin ? "super_admin" : "customer"
                    },
                    create: {
                        email: user.email,
                        name: user.name,
                        image: user.image,
                        role: isSuperAdmin ? "super_admin" : "customer"
                    }
                });
            }
            return true;
        },
        async jwt({ token, profile }) {
            // Check if login email belongs to allowed admin list via hardcoded environment domain 
            // In a real app, you would verify this against the Prisma DB User model.
            if (profile) {
                const allowedDomain = process.env.ADMIN_DOMAIN || "nova.internal";
                const isSuperAdmin = profile.email?.endsWith(`@${allowedDomain}`) || profile.email === process.env.SUPER_ADMIN_EMAIL;

                token.role = isSuperAdmin ? "super_admin" : "customer";
                token.picture = (profile as any).picture || token.picture;
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                (session.user as any).role = token.role;
                (session.user as any).id = token.sub;
            }
            return session;
        }
    },
    pages: {
        signIn: '/login',
    },
    session: {
        strategy: 'jwt'
    }
};
