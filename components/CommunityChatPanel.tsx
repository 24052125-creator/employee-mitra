'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { formatDistanceToNow } from 'date-fns';
import { 
  ChevronDown, 
  ChevronUp, 
  Send, 
  Users, 
  MessageCircle, 
  HelpCircle, 
  Lightbulb,
  Trash2,
  Flag,
  X
} from 'lucide-react';
import { 
  database, 
  messagesRef, 
  presenceRef, 
  ref, 
  push, 
  onValue, 
  remove, 
  set, 
  serverTimestamp, 
  onDisconnect 
} from '@/lib/firebase';

interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  content: string;
  type: 'query' | 'solution' | 'general';
  timestamp: number;
  flagged?: boolean;
}

interface OnlineUser {
  id: string;
  name: string;
  lastSeen: number;
}

interface CommunityChatPanelProps {
  isFloating?: boolean;
  onClose?: () => void;
}

export default function CommunityChatPanel({ isFloating = false, onClose }: CommunityChatPanelProps) {
  const { data: session } = useSession();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
  const [input, setInput] = useState('');
  const [messageType, setMessageType] = useState<'general' | 'query' | 'solution'>('general');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current && !isCollapsed) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isCollapsed]);

  // Listen to messages from Firebase
  useEffect(() => {
    const unsubscribe = onValue(messagesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const messageList: ChatMessage[] = Object.entries(data).map(([id, msg]: [string, any]) => ({
          id,
          userId: msg.userId,
          userName: msg.userName,
          userEmail: msg.userEmail,
          content: msg.content,
          type: msg.type || 'general',
          timestamp: msg.timestamp,
          flagged: msg.flagged || false,
        }));
        // Sort by timestamp
        messageList.sort((a, b) => a.timestamp - b.timestamp);
        setMessages(messageList);
      } else {
        setMessages([]);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Listen to online presence
  useEffect(() => {
    const unsubscribe = onValue(presenceRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const userList: OnlineUser[] = Object.entries(data).map(([id, user]: [string, any]) => ({
          id,
          name: user.name,
          lastSeen: user.lastSeen,
        }));
        setOnlineUsers(userList);
      } else {
        setOnlineUsers([]);
      }
    });

    return () => unsubscribe();
  }, []);

  // Set user presence when logged in
  useEffect(() => {
    if (session?.user?.id && session?.user?.name) {
      const userPresenceRef = ref(database, `community-chat/presence/${session.user.id}`);
      
      // Set user as online
      set(userPresenceRef, {
        name: session.user.name,
        lastSeen: Date.now(),
      });

      // Remove user presence on disconnect
      onDisconnect(userPresenceRef).remove();

      // Update presence periodically
      const interval = setInterval(() => {
        set(userPresenceRef, {
          name: session.user?.name,
          lastSeen: Date.now(),
        });
      }, 30000); // Every 30 seconds

      return () => {
        clearInterval(interval);
        remove(userPresenceRef);
      };
    }
  }, [session?.user?.id, session?.user?.name]);

  // eslint-disable-next-line react-hooks/preserve-manual-memoization
  const handleSend = useCallback(async () => {
    if (!input.trim() || !session?.user) return;

    const newMessage = {
      userId: session.user.id,
      userName: session.user.name || 'Anonymous',
      userEmail: session.user.email || '',
      content: input.trim(),
      type: messageType,
      timestamp: Date.now(),
      flagged: false,
    };

    try {
      await push(messagesRef, newMessage);
      setInput('');
      setMessageType('general');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  }, [input, messageType, session?.user]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    if (!session?.user) return;
    
    try {
      const messageRef = ref(database, `community-chat/messages/${messageId}`);
      await remove(messageRef);
    } catch (error) {
      console.error('Failed to delete message:', error);
    }
  };

  const handleFlagMessage = async (messageId: string) => {
    if (!session?.user) return;
    
    try {
      const messageRef = ref(database, `community-chat/messages/${messageId}/flagged`);
      await set(messageRef, true);
    } catch (error) {
      console.error('Failed to flag message:', error);
    }
  };

  const getMessageTypeIcon = (type: string) => {
    switch (type) {
      case 'query':
        return <HelpCircle className="w-4 h-4 text-orange-500" />;
      case 'solution':
        return <Lightbulb className="w-4 h-4 text-green-500" />;
      default:
        return <MessageCircle className="w-4 h-4 text-blue-500" />;
    }
  };

  const getMessageTypeBadge = (type: string) => {
    switch (type) {
      case 'query':
        return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'solution':
        return 'bg-green-100 text-green-700 border-green-200';
      default:
        return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  const containerClass = isFloating
    ? 'fixed right-4 bottom-4 w-96 max-h-[600px] z-50 shadow-2xl rounded-lg overflow-hidden border border-gray-200'
    : 'w-full bg-white rounded-lg shadow-lg overflow-hidden';

  return (
    <div className={containerClass}>
      {/* Header */}
      <div 
        className="bg-gradient-to-r from-purple-600 to-indigo-600 p-4 cursor-pointer select-none"
        onClick={() => setIsCollapsed(!isCollapsed)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <MessageCircle className="w-6 h-6 text-white" />
            <div>
              <h2 className="text-lg font-bold text-white">Community Chat</h2>
              <div className="flex items-center gap-2 text-purple-100 text-sm">
                <Users className="w-4 h-4" />
                <span>{onlineUsers.length} online</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isFloating && onClose && (
              <button 
                onClick={(e) => { e.stopPropagation(); onClose(); }}
                className="p-1 hover:bg-white/20 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            )}
            <button className="p-1 hover:bg-white/20 rounded-full transition-colors">
              {isCollapsed ? (
                <ChevronUp className="w-5 h-5 text-white" />
              ) : (
                <ChevronDown className="w-5 h-5 text-white" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible Content */}
      <div 
        className={`transition-all duration-300 ease-in-out ${
          isCollapsed ? 'max-h-0 opacity-0' : 'max-h-[500px] opacity-100'
        } overflow-hidden`}
      >
        {/* Online Users Bar */}
        {onlineUsers.length > 0 && (
          <div className="bg-gray-50 px-4 py-2 border-b flex items-center gap-2 overflow-x-auto">
            <span className="text-xs text-gray-500 whitespace-nowrap">Online:</span>
            <div className="flex gap-2">
              {onlineUsers.slice(0, 5).map((user) => (
                <span 
                  key={user.id} 
                  className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full whitespace-nowrap"
                >
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                  {user.name.split(' ')[0]}
                </span>
              ))}
              {onlineUsers.length > 5 && (
                <span className="text-xs text-gray-500 px-2 py-1">
                  +{onlineUsers.length - 5} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Messages Area */}
        <div 
          className="h-[300px] overflow-y-auto p-4 space-y-3 bg-gray-50"
          ref={scrollRef}
        >
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
            </div>
          ) : !session ? (
            <div className="text-center py-10 text-gray-500">
              <MessageCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>Please log in to join the conversation</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              <MessageCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No messages yet. Start the conversation!</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMe = session?.user?.id === msg.userId;
              return (
                <div 
                  key={msg.id} 
                  className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                >
                  <div 
                    className={`max-w-[80%] rounded-lg shadow-sm ${
                      isMe 
                        ? 'bg-purple-600 text-white rounded-tr-none' 
                        : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
                    } ${msg.flagged ? 'opacity-50' : ''}`}
                  >
                    {/* Message Header */}
                    <div className={`px-3 pt-2 pb-1 flex items-center justify-between gap-2 ${
                      isMe ? 'border-b border-purple-500' : 'border-b border-gray-100'
                    }`}>
                      <div className="flex items-center gap-2">
                        {!isMe && (
                          <span className="text-xs font-semibold text-gray-600">
                            {msg.userName}
                          </span>
                        )}
                        <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 text-xs rounded border ${getMessageTypeBadge(msg.type)}`}>
                          {getMessageTypeIcon(msg.type)}
                          {msg.type}
                        </span>
                      </div>
                      {/* Actions */}
                      <div className="flex items-center gap-1">
                        {isMe && (
                          <button 
                            onClick={() => handleDeleteMessage(msg.id)}
                            className="p-1 hover:bg-white/20 rounded opacity-60 hover:opacity-100 transition-opacity"
                            title="Delete message"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                        {!isMe && (
                          <button 
                            onClick={() => handleFlagMessage(msg.id)}
                            className="p-1 hover:bg-gray-100 rounded opacity-60 hover:opacity-100 transition-opacity"
                            title="Report message"
                          >
                            <Flag className="w-3 h-3 text-gray-500" />
                          </button>
                        )}
                      </div>
                    </div>
                    {/* Message Content */}
                    <div className="px-3 py-2">
                      <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                      <p className={`text-xs mt-1 ${isMe ? 'text-purple-200' : 'text-gray-400'}`}>
                        {formatDistanceToNow(msg.timestamp, { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Input Area */}
        {session && (
          <div className="p-4 bg-white border-t">
            {/* Message Type Selector */}
            <div className="flex gap-2 mb-3">
              {(['general', 'query', 'solution'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setMessageType(type)}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    messageType === type
                      ? type === 'query'
                        ? 'bg-orange-500 text-white'
                        : type === 'solution'
                        ? 'bg-green-500 text-white'
                        : 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {getMessageTypeIcon(type)}
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </button>
              ))}
            </div>
            {/* Input Row */}
            <div className="flex gap-2">
              <input
                type="text"
                className="flex-1 rounded-full border-2 border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 px-4 py-2 text-sm text-gray-900 placeholder-gray-400 transition-all"
                placeholder={
                  messageType === 'query' 
                    ? "Ask your question..." 
                    : messageType === 'solution' 
                    ? "Share your solution..." 
                    : "Type a message..."
                }
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim()}
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
