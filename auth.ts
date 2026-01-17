import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import dbConnect from './lib/db';
import User from './models/User';
import bcrypt from 'bcryptjs';
import { authConfig } from './auth.config';

export const { handlers, auth, signIn, signOut } = NextAuth({
    ...authConfig,
    providers: [
        Credentials({
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            authorize: async (credentials) => {
                await dbConnect();

                if (!credentials?.email || !credentials?.password) {
                    return null;
                }

                const user = await User.findOne({ email: credentials.email }).select('+password');

                if (!user) {
                    throw new Error('User not found.');
                }

                if (!user.password) {
                    throw new Error('Please sign in with your credentials');
                }

                const passwordMatch = await bcrypt.compare(
                    credentials.password as string,
                    user.password
                );

                if (!passwordMatch) {
                    throw new Error('Invalid credentials.');
                }

                return user;
            },
        }),
    ],
    callbacks: {
        ...authConfig.callbacks, // Keep authorized callback
        async signIn({ user, account, profile }) {
            return true;
        },
        async jwt({ token, user, trigger, session, account }) {
            if (user) {
                // Credentials
                token.id = user.id;
                token.role = (user as any).role;
            }
            return token;
        },
        async session({ session, token }) {
            if (token?.id) {
                session.user.id = token.id as string;
                (session.user as any).role = token.role;
            }
            return session;
        }
    },
});
