'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { ChevronDown, ChevronUp, MessageCircle } from 'lucide-react';
import Calendar from '@/components/Calendar';
import DashboardChat from '@/components/DashboardChat';
import CommunityChat from '@/components/CommunityChat';
import Navbar from '@/components/Navbar';

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isCommunityExpanded, setIsCommunityExpanded] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  if (status === 'loading') {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!session) {
    return null; // Will redirect
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8 bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-lg p-6 text-white">
          <h1 className="text-4xl font-bold">Dashboard</h1>
          <p className="mt-2 text-blue-100">Welcome back, {session.user?.name} 👋</p>
          <p className="mt-1 text-sm text-blue-200">Here's your productivity hub for today</p>
        </div>

        {/* Main Content Grid - Calendar 1/3, Chat 2/3 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Calendar (1/3 width) */}
          <div className="lg:col-span-1 h-[650px]">
            <div className="h-full bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden">
              <Calendar />
            </div>
          </div>

          {/* Right Column: Chat (2/3 width) */}
          <div className="lg:col-span-2 h-[650px]">
            <div className="h-full bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300">
              <DashboardChat />
            </div>
          </div>
        </div>

        {/* Community Chat Section */}
        <div className="mt-8">
          {/* Collapsible Header */}
          <button
            onClick={() => setIsCommunityExpanded(!isCommunityExpanded)}
            className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 rounded-t-lg p-4 flex items-center justify-between text-white shadow-lg hover:shadow-xl transition-all duration-300"
          >
            <div className="flex items-center gap-3">
              <MessageCircle className="w-6 h-6" />
              <div className="text-left">
                <h2 className="text-xl font-bold">Community Chat</h2>
                <p className="text-sm text-purple-200">Connect with colleagues, share queries and solutions</p>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full">
              <span className="text-sm">
                {isCommunityExpanded ? 'Collapse' : 'Expand'}
              </span>
              {isCommunityExpanded ? (
                <ChevronUp className="w-5 h-5" />
              ) : (
                <ChevronDown className="w-5 h-5" />
              )}
            </div>
          </button>

          {/* Collapsible Content */}
          <div 
            className={`transition-all duration-500 ease-in-out overflow-hidden ${
              isCommunityExpanded ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'
            }`}
          >
            <div className="bg-white rounded-b-lg shadow-lg max-h-[600px] overflow-y-auto">
              <CommunityChat hideHeader={true} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

