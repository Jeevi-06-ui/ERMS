"use client";

import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { auth } from "@/lib/firebase";
import { Send, Loader2, MessageSquare } from "lucide-react";
import { io, Socket } from "socket.io-client";
import { API_BASE_URL } from "@/lib/config";

interface Message {
  _id: string;
  senderId: {
    _id: string;
    name: string;
    role: string;
    department: string;
    email?: string;
  };
  content: string;
  isSystem: boolean;
  createdAt: string;
}

export default function ChatPage() {
  const { dbUser, loading } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    fetchMessages();

    // Connect to WebSocket
    const newSocket = io(API_BASE_URL);
    setSocket(newSocket);

    newSocket.on("connect", () => {
      setIsConnected(true);
    });

    newSocket.on("disconnect", () => {
      setIsConnected(false);
    });

    newSocket.on("receive_message", (message: Message) => {
      setMessages(prev => [...prev, message]);
    });

    return () => {
      newSocket.disconnect();
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) return;
      const response = await fetch(`${API_BASE_URL}/api/messages`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        setMessages(await response.json());
      }
    } catch (error) {
      console.error("Failed to fetch messages", error);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !socket || !dbUser) return;

    // Send through WebSocket
    socket.emit("send_message", {
      userId: dbUser._id,
      content: newMessage.trim()
    });

    setNewMessage("");
  };

  if (loading) {
    return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-[var(--accent)] animate-spin" /></div>;
  }

  return (
    <div className="flex-1 flex flex-col glass-strong rounded-3xl border border-[var(--glass-border)] overflow-hidden animate-fade-in-up min-h-0">
      {/* Header */}
      <div className="p-6 border-b border-[var(--glass-border)] bg-[var(--surface-hover)] flex justify-between items-center z-10">
        <div>
          <h1 className="text-xl font-display font-bold text-[var(--foreground)] flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-[var(--accent)]" /> Company General
          </h1>
          <p className="text-[var(--muted)] text-sm flex items-center gap-2 mt-1">
            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'} animate-pulse`} />
            {isConnected ? 'Connected to Real-Time Server' : 'Disconnected'}
          </p>
        </div>
        <div className="flex -space-x-2">
          {/* Mock active users avatars */}
          {[1, 2, 3].map(i => (
            <div key={i} className="w-8 h-8 rounded-full border-2 border-[var(--glass-bg)] bg-[var(--accent-soft)] flex items-center justify-center text-xs font-bold text-white shadow-sm">
              U{i}
            </div>
          ))}
          <div className="w-8 h-8 rounded-full border-2 border-[var(--glass-bg)] bg-[var(--surface-hover)] flex items-center justify-center text-xs font-bold text-[var(--foreground)] shadow-sm">
            +5
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth">
        {messages.map((msg) => {
          const senderObj = typeof msg.senderId === 'object' && msg.senderId !== null ? msg.senderId : null;
          const isMe = (senderObj?._id || msg.senderId) === dbUser?._id;

          const senderName = senderObj?.name || (senderObj?.email ? senderObj.email.split('@')[0] : 'Team Member');
          const senderRole = senderObj?.role ? senderObj.role.replace('_', ' ') : 'Member';
          const initialLetter = senderName.charAt(0).toUpperCase() || 'U';

          return (
            <div key={msg._id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
              {/* Avatar Icon */}
              <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-bold shadow-md ${
                isMe 
                  ? 'bg-gradient-to-br from-[var(--accent)] to-[var(--accent-2)] text-white shadow-[0_0_10px_rgba(74,141,255,0.4)]' 
                  : 'bg-indigo-600 text-white shadow-[0_0_10px_rgba(79,70,229,0.3)]'
              }`}>
                {initialLetter}
              </div>
              
              <div className={`flex flex-col max-w-[70%] ${isMe ? 'items-end' : 'items-start'}`}>
                {/* Sender Name & Details Header */}
                <div className="flex items-center gap-2 mb-1 px-1 flex-wrap">
                  <span className="text-sm font-bold text-[var(--foreground)]">
                    {isMe ? `${senderName} (You)` : senderName}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    {senderRole}
                  </span>
                  <span className="text-xs text-[var(--muted)]">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                
                {/* Message Bubble */}
                <div className={`p-4 rounded-2xl ${
                  isMe 
                    ? 'bg-[var(--accent)] text-white rounded-tr-sm shadow-[0_4px_15px_rgba(74,141,255,0.25)]' 
                    : 'bg-[var(--surface-hover)] border border-[var(--glass-border)] text-[var(--foreground)] rounded-tl-sm'
                }`}>
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-[var(--surface-hover)] border-t border-[var(--glass-border)]">
        <form onSubmit={handleSendMessage} className="flex gap-3">
          <input 
            type="text" 
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message to everyone..." 
            className="flex-1 bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-xl px-4 py-3 text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] transition-colors"
          />
          <button 
            type="submit"
            disabled={!isConnected || !newMessage.trim()}
            className="w-12 h-12 flex items-center justify-center bg-[var(--accent)] hover:bg-[var(--accent-soft)] text-white rounded-xl transition-colors shadow-[0_0_15px_rgba(74,141,255,0.3)] disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
          >
            <Send className="w-5 h-5 ml-1" />
          </button>
        </form>
      </div>
    </div>
  );
}
