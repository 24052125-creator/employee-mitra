import type { NextAuthConfig } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';

// Notice this is only an object, not a full NextAuth init
export const authConfig = {
    pages: {
        signIn: '/login',
    },
    providers: [
        // We need to list providers here for Typescript/NextAuth to be happy, 
        // but the actual heavy lifting (db logic) stays in auth.ts
        Credentials({})
    ],
    callbacks: {
        authorized({ auth, request: { nextUrl } }) {
            const isLoggedIn = !!auth?.user;
            const isOnDashboard = nextUrl.pathname.startsWith('/dashboard');

            if (isOnDashboard) {
                if (isLoggedIn) return true;
                return false; // Redirect unauthenticated users to login page
            }
            return true;
        },
    },
} satisfies NextAuthConfig;
