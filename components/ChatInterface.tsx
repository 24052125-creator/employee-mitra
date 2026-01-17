'use client';

import { useState, useRef, useEffect } from 'react';
import useSWR from 'swr';
import { useSession } from 'next-auth/react';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function ChatInterface() {
  const { data: session } = useSession();
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Poll every 3 seconds for new messages
  const { data: messages, mutate } = useSWR('/api/chat', fetcher, { refreshInterval: 3000 });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    if (!session) {
        alert('Please login to send messages');
        return;
    }

    const tempContent = input;
    setInput(''); // Clear input immediately

    try {
      await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: tempContent }),
      });
      mutate(); // Trigger re-fetch
    } catch (error) {
      console.error('Failed to send message', error);
      setInput(tempContent); // Revert on failure
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden flex flex-col h-[500px]">
      <div className="bg-blue-600 p-4">
        <h2 className="text-lg font-medium text-white">Employee Mitra & Team Chat</h2>
        <p className="text-blue-100 text-sm">
            {session ? `Logged in as ${session.user?.name}` : 'Please Log In'}
        </p>
      </div>
      
      <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-gray-50" ref={scrollRef}>
        {!messages ? (
            <p className="text-center text-gray-500">Loading chat...</p>
        ) : messages.error ? (
             <p className="text-center text-red-500">Error loading chat. Please try logging in.</p>
        ) : messages.length === 0 ? (
             <p className="text-center text-gray-500">No messages yet. Say hello!</p>
        ) : (
            messages.map((msg: any) => {
                const isMe = session?.user?.email === msg.sender?.email || session?.user?.id === msg.sender?._id;
                return (
                    <div key={msg._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div className={`p-3 rounded-lg shadow-sm max-w-[80%] ${
                            isMe 
                            ? 'bg-blue-600 text-white rounded-tr-none' 
                            : 'bg-white text-gray-800 rounded-tl-none border border-gray-200'
                        }`}>
                            {!isMe && <p className="text-xs font-bold text-gray-500 mb-1">{msg.sender?.name || 'Unknown'}</p>}
                            <p className="text-sm">{msg.content}</p>
                        </div>
                    </div>
                );
            })
        )}
      </div>

      <div className="border-t border-gray-200 p-4 bg-white">
        <div className="flex space-x-3">
          <input
            type="text"
            className="flex-1 rounded-full border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-4 py-2 border"
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={!session}
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={!session}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-full shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
