'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { MessageCircle } from 'lucide-react';

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <>
      <nav className="bg-gradient-to-r from-blue-600 to-blue-700 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <Link href="/" className="text-2xl font-bold text-white hover:text-blue-100 transition-colors duration-200">
                  🤖 Employee Mitra
                </Link>
              </div>
              <div className="hidden sm:ml-10 sm:flex sm:space-x-2">
                <Link
                  href="/"
                  className="text-white hover:bg-blue-500 hover:bg-opacity-30 inline-flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all duration-200"
                >
                  Home
                </Link>
                {session && (
                    <Link
                      href="/dashboard"
                      className="text-white hover:bg-blue-500 hover:bg-opacity-30 inline-flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all duration-200"
                    >
                      Dashboard
                    </Link>
                )}
                <Link
                  href="/#how-it-works"
                  className="text-white hover:bg-blue-500 hover:bg-opacity-30 inline-flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all duration-200"
                >
                  How It Works
                </Link>
                <Link
                  href="/#features"
                  className="text-white hover:bg-blue-500 hover:bg-opacity-30 inline-flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all duration-200"
                >
                  Features
                </Link>
                <Link
                  href="/#about"
                  className="text-white hover:bg-blue-500 hover:bg-opacity-30 inline-flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all duration-200"
                >
                  About
                </Link>
                {/* Community Chat Link */}
                {session && (
                  <Link
                    href="/community"
                    className="text-white hover:bg-purple-500 hover:bg-opacity-50 inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Community
                  </Link>
                )}
              </div>
            </div>
            <div className="hidden sm:ml-6 sm:flex sm:items-center space-x-4">
              {session ? (
                  <>
                      <span className="text-white text-sm font-medium bg-blue-500 bg-opacity-30 px-3 py-2 rounded-md">
                        👋 {session.user?.name?.split(' ')[0] || 'User'}
                      </span>
                      <button
                          onClick={() => signOut({ callbackUrl: '/' })}
                          className="text-white bg-red-500 hover:bg-red-600 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 shadow-md hover:shadow-lg"
                      >
                          Logout
                      </button>
                  </>
              ) : (
                  <>
                      <Link
                      href="/login"
                      className="text-white hover:bg-blue-500 hover:bg-opacity-30 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200"
                      >
                      Login
                      </Link>
                      <Link
                      href="/register"
                      className="bg-white text-blue-600 hover:bg-blue-50 px-5 py-2 rounded-md text-sm font-semibold shadow-md hover:shadow-lg transition-all duration-200"
                      >
                      Register
                      </Link>
                  </>
              )}
            </div>
          </div>
        </div>
      </nav>

    </>
  );
}

