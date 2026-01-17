'use client';

import useSWR, { mutate } from 'swr';
import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { 
  MessageSquare, 
  Search, 
  Plus, 
  ThumbsUp, 
  X,
  Clock,
  Trash2,
  Send,
  Edit2,
  Check
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface Author {
    _id: string;
    name: string;
    image?: string;
}

interface Thread {
    _id: string;
    topic: string;
    content: string;
    author: Author;
    createdAt: string;
    replyCount: number;
    category: string;
    likes: string[];
    upvotes: number;
    parentId?: string;
}

const CATEGORIES = ['All', 'General', 'Technical', 'HR', 'Social', 'Ideas', 'IT Support', 'Developer'];

const CATEGORY_STYLES: Record<string, { bg: string, text: string, border: string, ring: string, light: string, dot: string }> = {
  General: { bg: 'bg-blue-600', text: 'text-blue-600', border: 'border-blue-500', ring: 'ring-blue-500', light: 'bg-blue-50', dot: 'bg-blue-400' },
  Technical: { bg: 'bg-emerald-600', text: 'text-emerald-600', border: 'border-emerald-500', ring: 'ring-emerald-500', light: 'bg-emerald-50', dot: 'bg-emerald-400' },
  HR: { bg: 'bg-rose-600', text: 'text-rose-600', border: 'border-rose-500', ring: 'ring-rose-500', light: 'bg-rose-50', dot: 'bg-rose-400' },
  Social: { bg: 'bg-amber-600', text: 'text-amber-600', border: 'border-amber-500', ring: 'ring-amber-500', light: 'bg-amber-50', dot: 'bg-amber-400' },
  Ideas: { bg: 'bg-violet-600', text: 'text-violet-600', border: 'border-violet-500', ring: 'ring-violet-500', light: 'bg-violet-50', dot: 'bg-violet-400' },
  'IT Support': { bg: 'bg-orange-600', text: 'text-orange-600', border: 'border-orange-500', ring: 'ring-orange-500', light: 'bg-orange-50', dot: 'bg-orange-400' },
  Developer: { bg: 'bg-indigo-600', text: 'text-indigo-600', border: 'border-indigo-500', ring: 'ring-indigo-500', light: 'bg-indigo-50', dot: 'bg-indigo-400' },
  All: { bg: 'bg-blue-600', text: 'text-blue-600', border: 'border-blue-500', ring: 'ring-blue-500', light: 'bg-blue-50', dot: 'bg-blue-400' }
};

export default function CommunityChat({ hideHeader = false }: { hideHeader?: boolean }) {
  const { data: session } = useSession();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [expandedThreads, setExpandedThreads] = useState<Set<string>>(new Set());
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [editingThread, setEditingThread] = useState<Thread | null>(null);

  // SWR for main threads
  const { data: threads, error, isLoading } = useSWR(
    `/api/community?category=${activeCategory}&search=${searchTerm}`, 
    fetcher,
    { refreshInterval: 10000 }
  );

  const toggleThread = (threadId: string) => {
    const newExpanded = new Set(expandedThreads);
    if (newExpanded.has(threadId)) {
      newExpanded.delete(threadId);
    } else {
      newExpanded.add(threadId);
    }
    setExpandedThreads(newExpanded);
  };

  const handleLike = async (threadId: string) => {
    if (!session) return;
    try {
      const res = await fetch(`/api/community/${threadId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'like' })
      });
      if (!res.ok) throw new Error('Like failed');
      
      // Refresh both main list and replies if needed
      mutate(`/api/community?category=${activeCategory}&search=${searchTerm}`);
      mutate(`/api/community?parentId=${threadId}`); 
    } catch (error) {
      console.error("Like failed", error);
      alert("Something went wrong while liking the post.");
    }
  };

  const handleDelete = async (threadId: string) => {
    if (!confirm('Are you sure you want to delete this?')) return;
    try {
      const res = await fetch(`/api/community/${threadId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      
      mutate(`/api/community?category=${activeCategory}&search=${searchTerm}`);
    } catch (error) {
      console.error("Delete failed", error);
      alert("Failed to delete the post.");
    }
  };

  return (
    <div className={`bg-slate-50 min-h-screen ${hideHeader ? '' : 'pb-20'}`}>
      {/* Header Section */}
      {!hideHeader && (
        <div className="bg-white border-b sticky top-0 z-30 shadow-sm">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Community Hub</h1>
                <p className="text-sm text-slate-500">Collaborate, share, and solve together.</p>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="relative flex-1 md:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Search discussions..." 
                    className="w-full pl-10 pr-4 py-2 bg-slate-100 border-transparent rounded-full text-sm focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <button 
                  onClick={() => setShowNewPostModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-sm font-semibold shadow-md shadow-blue-200 transition-all active:scale-95 whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>New Post</span>
                </button>
              </div>
            </div>

            {/* Category Filters */}
            <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-2 scrollbar-hide">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap shadow-sm active:scale-95 ${
                    activeCategory === cat 
                      ? `${CATEGORY_STYLES[cat]?.bg || 'bg-blue-600'} text-white ring-2 ring-offset-1 ${CATEGORY_STYLES[cat]?.ring || 'ring-blue-500/20'}` 
                      : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="space-y-4 pb-10">
          {isLoading && !threads ? (
            Array(3).fill(0).map((_, i) => (
              <div key={i} className="bg-white rounded-xl h-40 animate-pulse border border-slate-200" />
            ))
          ) : error ? (
            <div className="bg-red-50 text-red-600 p-8 rounded-xl text-center border border-red-100">
              Failed to load discussions.
            </div>
          ) : threads?.length === 0 ? (
            <div className="bg-white p-12 rounded-xl text-center border border-slate-200 shadow-sm">
              <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900">No discussions yet</h3>
              <p className="text-slate-500 mt-1">Be the first to start a conversation!</p>
            </div>
          ) : (
            threads.map((thread: Thread) => (
              <PostCard 
                key={thread._id} 
                thread={thread} 
                isExpanded={expandedThreads.has(thread._id)}
                onToggle={() => toggleThread(thread._id)}
                onLike={() => handleLike(thread._id)}
                onDelete={() => handleDelete(thread._id)}
                onEdit={() => setEditingThread(thread)}
                sessionUser={session?.user}
              />
            ))
          )}
        </div>
      </div>

      {showNewPostModal && (
        <NewPostModal 
          onClose={() => setShowNewPostModal(false)} 
          onSuccess={() => {
            setShowNewPostModal(false);
            mutate(`/api/community?category=${activeCategory}&search=${searchTerm}`);
          }}
        />
      )}

      {editingThread && (
        <EditPostModal 
          thread={editingThread}
          onClose={() => setEditingThread(null)} 
          onSuccess={() => {
            setEditingThread(null);
            mutate(`/api/community?category=${activeCategory}&search=${searchTerm}`);
          }}
        />
      )}
    </div>
  );
}

function PostCard({ 
  thread, 
  isExpanded, 
  onToggle, 
  onLike, 
  onDelete,
  onEdit,
  sessionUser 
}: { 
  thread: Thread; 
  isExpanded: boolean; 
  onToggle: () => void;
  onLike: () => void;
  onDelete: () => void;
  onEdit: () => void;
  sessionUser: any;
}) {
  const isAuthor = sessionUser?.id === thread.author?._id;
  const hasLiked = thread.likes?.includes(sessionUser?.id);

  const catStyle = CATEGORY_STYLES[thread.category] || CATEGORY_STYLES.General;

  return (
    <div className={`bg-white rounded-xl border border-slate-200 overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 border-l-4 ${catStyle.border} ${isExpanded ? `ring-2 ${catStyle.ring}/10 shadow-md` : 'shadow-sm'}`}>
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-sm">
               {thread.author?.image ? (
                 <img src={thread.author.image} alt={thread.author.name} className="w-full h-full rounded-full object-cover" />
               ) : (
                 thread.author?.name?.charAt(0) || 'U'
               )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-900">{thread.author?.name || 'Unknown User'}</span>
                <span className={`text-[10px] ${catStyle.light} ${catStyle.text} px-2.5 py-1 rounded-lg font-bold uppercase tracking-wider border ${catStyle.border.replace('bg-', 'border-').replace('-600', '-100')}`}>
                  {thread.category}
                </span>
              </div>
              <div className="text-xs text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true })}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-1">
            {isAuthor && (
              <>
                <button 
                  onClick={(e) => { 
                    e.stopPropagation(); 
                    onEdit();
                  }}
                  className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-full transition-colors"
                  title="Edit Post"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>

        <div className="mt-4 cursor-pointer" onClick={onToggle}>
          <h2 className="text-xl font-bold text-slate-900 leading-tight mb-2">{thread.topic}</h2>
          <p className="text-slate-600 leading-relaxed line-clamp-3">{thread.content}</p>
        </div>

        <div className="mt-6 flex items-center gap-6 pt-4 border-t border-slate-50">
          <button 
            onClick={(e) => { e.stopPropagation(); onLike(); }}
            className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${hasLiked ? 'text-blue-600' : 'text-slate-500 hover:text-blue-600'}`}
          >
            <ThumbsUp className={`w-4 h-4 ${hasLiked ? 'fill-blue-600' : ''}`} />
            <span>{thread.upvotes || 0}</span>
          </button>

          <button 
            onClick={(e) => { e.stopPropagation(); onToggle(); }}
            className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${isExpanded ? 'text-blue-600' : 'text-slate-500 hover:text-blue-600'}`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>{thread.replyCount || 0} Replies</span>
          </button>
          
          <button 
            onClick={(e) => { e.stopPropagation(); onToggle(); }}
            className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-blue-600 ml-auto"
          >
            {isExpanded ? 'Hide Thread' : 'Reply'}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className={`${catStyle.light}/40 border-t border-slate-100 p-5 md:p-8 relative`}>
          <div className="absolute top-0 left-8 bottom-0 w-px bg-slate-200/50"></div>
          <div className="max-w-2xl mx-auto relative z-10">
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">Discussion Thread</h4>
            <div className="space-y-6 mb-8">
              <RepliesList parentId={thread._id} catStyle={catStyle} />
            </div>
            
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
               <ReplyInput parentId={thread._id} onSuccess={() => mutate(`/api/community?parentId=${thread._id}`)} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function RepliesList({ parentId, catStyle }: { parentId: string, catStyle: any }) {
  const { data: replies, isLoading } = useSWR(`/api/community?parentId=${parentId}`, fetcher);

  if (isLoading) return <div className="text-center py-4 text-slate-400 text-sm">Loading replies...</div>;
  if (!replies || replies.length === 0) return <div className="text-center py-6 text-slate-400 text-sm italic">No replies yet.</div>;

  return (
    <div className="space-y-8 relative">
      {replies.map((reply: Thread, index: number) => (
        <div key={reply._id} className="flex gap-4 group relative">
          {/* Thread Line - connecting avatars */}
          <div className="relative flex flex-col items-center">
             <div className={`w-8 h-8 rounded-full ${catStyle.light} flex items-center justify-center ${catStyle.text} font-bold text-xs ring-2 ring-white shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:ring-${catStyle.text.split('-')[1]}-200 z-10`}>
                {reply.author?.name?.charAt(0) || 'U'}
             </div>
             {index !== replies.length - 1 && (
               <div className="absolute top-8 bottom-[-32px] w-0.5 bg-gradient-to-b from-slate-200 to-transparent"></div>
             )}
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-slate-900 group-hover:text-blue-600 transition-colors">{reply.author?.name}</span>
                <span className="text-[10px] text-slate-400 font-medium bg-slate-100 px-1.5 py-0.5 rounded-md">
                  {formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true })}
                </span>
              </div>
            </div>
            <div className={`text-sm text-slate-600 bg-white/80 backdrop-blur-sm p-4 rounded-2xl border border-slate-100 shadow-sm transition-all duration-300 group-hover:shadow-md group-hover:border-${catStyle.text.split('-')[1]}-100 group-hover:bg-white`}>
              {reply.content}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function ReplyInput({ parentId, onSuccess }: { parentId: string, onSuccess: () => void }) {
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!content.trim() || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await fetch('/api/community', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, parentId })
      });
      setContent('');
      onSuccess();
      mutate('/api/community');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const { data: session } = useSession();

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 mb-1">
        <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500 ring-2 ring-white">
          {session?.user?.name?.charAt(0) || 'U'}
        </div>
        <span className="text-xs font-semibold text-slate-500">Writing as {session?.user?.name || 'Guest'}</span>
      </div>
      <textarea
        placeholder="Share your thoughts or ask a follow-up..."
        rows={2}
        className="w-full border-none focus:ring-0 text-sm p-0 placeholder-slate-400 resize-none bg-transparent min-h-[60px]"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
          }
        }}
      />
      <div className="flex items-center justify-between pt-2 border-t border-slate-50">
        <span className="text-[10px] text-slate-400 italic">Press Enter to send</span>
        <button 
          onClick={handleSubmit}
          disabled={!content.trim() || isSubmitting}
          className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white rounded-lg text-xs font-bold transition-all"
        >
          {isSubmitting ? 'Posting...' : 'Reply'}
          <Send className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}

function NewPostModal({ onClose, onSuccess }: { onClose: () => void, onSuccess: () => void }) {
  const [topic, setTopic] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || !content.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await fetch('/api/community', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, content, category })
      });
      onSuccess();
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-900">Start New Discussion</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5 leading-none">Topic Title</label>
            <input 
              type="text" 
              required
              placeholder="e.g., How do I set up my developer environment?"
              className="w-full border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 transition-all font-medium text-slate-800"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5 leading-none">Category</label>
            <select 
              className="w-full border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 bg-slate-50 font-medium text-slate-800"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.filter(c => c !== 'All').map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5 leading-none">Post Content</label>
            <textarea 
              required
              rows={5}
              placeholder="Provide more context..."
              className="w-full border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 transition-all resize-none text-slate-800"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4">
            <button type="button" onClick={onClose} className="px-6 py-2.5 text-slate-600 text-sm font-bold hover:bg-slate-50 rounded-xl transition-all">
              Cancel
            </button>
            <button 
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white text-sm font-bold rounded-xl shadow-lg transition-all active:scale-95 flex items-center gap-2"
            >
              {isSubmitting ? 'Posting...' : 'Post Discussion'}
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EditPostModal({ thread, onClose, onSuccess }: { thread: Thread, onClose: () => void, onSuccess: () => void }) {
  const [topic, setTopic] = useState(thread.topic);
  const [content, setContent] = useState(thread.content);
  const [category, setCategory] = useState(thread.category);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || !content.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/community/${thread._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, content, category })
      });
      if (!res.ok) throw new Error('Update failed');
      onSuccess();
    } catch (error) {
      console.error(error);
      alert("Failed to update discussion.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-900">Edit Discussion</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5 leading-none">Topic Title</label>
            <input 
              type="text" 
              required
              placeholder="e.g., How do I set up my developer environment?"
              className="w-full border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 transition-all font-medium text-slate-800"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5 leading-none">Category</label>
            <select 
              className="w-full border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 bg-slate-50 font-medium text-slate-800"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {[ 'General', 'Technical', 'HR', 'Social', 'Ideas', 'IT Support', 'Developer'].filter(c => c !== 'All').map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5 leading-none">Post Content</label>
            <textarea 
              required
              rows={5}
              placeholder="Provide more context..."
              className="w-full border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 transition-all resize-none text-slate-800"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4">
            <button type="button" onClick={onClose} className="px-6 py-2.5 text-slate-600 text-sm font-bold hover:bg-slate-50 rounded-xl transition-all">
              Cancel
            </button>
            <button 
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white text-sm font-bold rounded-xl shadow-lg transition-all active:scale-95 flex items-center gap-2"
            >
              {isSubmitting ? 'Saving...' : 'Save Changes'}
              <Check className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
