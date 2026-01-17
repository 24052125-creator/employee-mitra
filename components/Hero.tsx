'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';

export default function Hero() {
  const { data: session } = useSession();

  return (
    <div className="bg-blue-50 border-b border-blue-100">
      <div className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl sm:tracking-tight lg:text-6xl">
            Welcome to Employee Mitra
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-900">
            Boost productivity with your AI-powered workplace companion. Schedule meetings, manage tasks, and get instant answers.
          </p>
          <div className="mt-10 max-w-sm mx-auto sm:max-w-none sm:flex sm:justify-center">
            <div className="space-y-4 sm:space-y-0 sm:mx-auto">
              <Link
                href={session ? "/dashboard" : "/register"}
                className="flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-600 sm:px-12 md:py-4 md:text-lg w-full sm:w-auto"
              >
                {session ? "Visit Dashboard" : "Get Started"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
