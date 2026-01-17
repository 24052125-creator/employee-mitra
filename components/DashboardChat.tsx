'use client';

import { useState, useRef, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Plus, X, FileText } from 'lucide-react';

interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
}

interface UploadedPdf {
    fileName: string;
    text: string;
    numPages: number;
}

export default function DashboardChat() {
  const { data: session } = useSession();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [hasHydrated, setHasHydrated] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [uploadedPdf, setUploadedPdf] = useState<UploadedPdf | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load messages from localStorage on mount
  useEffect(() => {
    if (session?.user?.id && !hasHydrated) {
      const savedMessages = localStorage.getItem(`chat_history_${session.user.id}`);
      if (savedMessages) {
        try {
          setMessages(JSON.parse(savedMessages));
        } catch (e) {
          console.error("Failed to parse chat history", e);
        }
      } else {
        // Initial greeting if no history
        setMessages([
          { id: '1', role: 'assistant', content: 'Hello! I can help you with questions about the HCLTech Annual Report or your daily tasks. You can also upload a PDF for me to analyze!' }
        ]);
      }
      setHasHydrated(true);
    }
  }, [session?.user?.id, hasHydrated]);

  // Save messages to localStorage when updated
  useEffect(() => {
    if (session?.user?.id && hasHydrated) {
      localStorage.setItem(`chat_history_${session.user.id}`, JSON.stringify(messages));
    }
  }, [messages, session?.user?.id, hasHydrated]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.includes('pdf')) {
      alert('Please upload a PDF file');
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('pdf', file);

      const response = await fetch('/api/upload-pdf', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to upload PDF');
      }

      setUploadedPdf({
        fileName: data.fileName,
        text: data.text,
        numPages: data.numPages,
      });

      // Add a message confirming the upload
      const uploadMsg: ChatMessage = {
        id: Date.now().toString(),
        role: 'assistant',
        content: `📄 I've loaded "${data.fileName}" (${data.numPages} pages). Feel free to ask me any questions about this document!`,
      };
      setMessages(prev => [...prev, uploadMsg]);

    } catch (error) {
      console.error('Error uploading PDF:', error);
      alert(error instanceof Error ? error.message : 'Failed to upload PDF');
    } finally {
      setIsUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemovePdf = () => {
    setUploadedPdf(null);
    const removeMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'assistant',
      content: '📄 PDF removed. Feel free to upload a new document or ask me anything!',
    };
    setMessages(prev => [...prev, removeMsg]);
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    const currentInput = input; // Capture input for API call
    setInput('');
    setIsTyping(true);

    try {
        const response = await fetch('/api/ai-chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: currentInput }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const errorMessage = errorData.error || `Failed to get response: ${response.statusText}`;
            throw new Error(errorMessage);
        }

        const data = await response.json();
        
        let aiContent = data.answer || "I'm sorry, I couldn't understand that.";

        if (data.confidence && data.confidence < 0.5) {
             aiContent += "\n\n(Note: Low confidence in this answer)";
        }

        const aiMsg: ChatMessage = { 
            id: (Date.now() + 1).toString(), 
            role: 'assistant', 
            content: aiContent 
        };
        setMessages(prev => [...prev, aiMsg]);
        
    } catch (error) {
        console.error('Error fetching AI response:', error);
         const errorMsg: ChatMessage = { 
            id: (Date.now() + 1).toString(), 
            role: 'assistant', 
            content: error instanceof Error ? `Error: ${error.message}` : "Sorry, I'm having trouble connecting to my brain right now. Please try again later." 
        };
        setMessages(prev => [...prev, errorMsg]);
    } finally {
        setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Gradient Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-4 rounded-t-lg">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          🤖 Employee Mitra
        </h2>
        <p className="text-sm text-blue-100 mt-1">Hi {session?.user?.name?.split(' ')[0] || 'User'}! How can I help?</p>
      </div>
      
      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 p-4 bg-gray-50" ref={scrollRef}>
        {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`p-3 rounded-lg max-w-[85%] text-sm whitespace-pre-wrap ${
                    msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-tr-none' 
                    : 'bg-gray-100 text-gray-800 rounded-tl-none'
                }`}>
                    {msg.content}
                </div>
            </div>
        ))}
        {isTyping && (
             <div className="flex justify-start">
                <div className="bg-gray-100 p-3 rounded-lg rounded-tl-none text-sm text-gray-500 italic">
                    Thinking...
                </div>
            </div>
        )}
      </div>

      {/* Uploaded PDF Badge */}
      {uploadedPdf && (
        <div className="px-4 py-2 bg-blue-50 border-t border-blue-100">
          <div className="flex items-center gap-2 text-sm text-blue-700">
            <FileText className="w-4 h-4" />
            <span className="font-medium truncate flex-1">{uploadedPdf.fileName}</span>
            <span className="text-blue-500">({uploadedPdf.numPages} pages)</span>
            <button
              onClick={handleRemovePdf}
              className="p-1 hover:bg-blue-100 rounded-full transition-colors"
              title="Remove PDF"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="p-4 bg-white border-t flex space-x-2">
        {/* Hidden file input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          accept=".pdf,application/pdf"
          className="hidden"
        />
        
        {/* Upload PDF button */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="inline-flex items-center justify-center w-12 h-12 border-2 border-gray-300 rounded-md text-gray-500 hover:border-blue-500 hover:text-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          title="Upload PDF"
        >
          {isUploading ? (
            <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
          ) : (
            <Plus className="w-5 h-5" />
          )}
        </button>

        <input
          type="text"
          className="flex-1 rounded-md border-2 border-gray-300 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 px-4 py-3 text-gray-900 placeholder-gray-400"
          placeholder="Type your message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          onClick={handleSend}
          className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-semibold rounded-md shadow-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
        >
          Send 📤
        </button>
      </div>
    </div>
  );
}
