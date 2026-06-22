"use client";

import React, { useState, useRef, useEffect, FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowUp, Cpu, LogOut, History, Sparkles, Bot, Zap, Trash2
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import Link from "next/link";
import { User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";

interface Message {
  role: "user" | "assistant";
  content: string;
  time?: string;
}

interface Chat {
  id: string;
  title: string;
  created_at: string;
}

interface Usage {
  used: number;
  limit: number;
}

export default function ChatInterface({ user }: { user: User }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [fetchingChat, setFetchingChat] = useState<boolean>(false);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [chats, setChats] = useState<Chat[]>([]);
  const [usage, setUsage] = useState<Usage | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const formatTime = (): string => {
    return new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "numeric",
      hour12: true,
    }).format(new Date());
  };

  useEffect(() => {
    fetchChats();
    fetchUsage();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  const fetchChats = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/chats`, {
      headers: { 
        Authorization: `Bearer ${session?.access_token}` 
      }
    });
    if (response.ok) {
      const data = await response.json();
      setChats(data);
    }
  };

  const fetchUsage = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/usage`, {
      headers: { 
        Authorization: `Bearer ${session?.access_token}` 
      }
    });
    if (response.ok) {
      const data = await response.json();
      setUsage(data);
    }
  };

  const loadChat = async (chatId: string) => {
    setFetchingChat(true);
    setCurrentChatId(chatId);
    const { data: { session } } = await supabase.auth.getSession();
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/chats/${chatId}`, {
        headers: { 
          Authorization: `Bearer ${session?.access_token}` 
        }
      });
      if (response.ok) {
        const data = await response.json();
        setMessages(data);
      }
    } catch (err) {
      console.error("Failed to load chat:", err);
    } finally {
      setFetchingChat(false);
    }
  };

  const startNewChat = () => {
    setCurrentChatId(null);
    setMessages([]);
    setInput("");
  };

  const deleteChat = async (chatId: string) => {
    const { data: { session } } = await supabase.auth.getSession();
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/chats/${chatId}`, {
        method: 'DELETE',
        headers: { 
          Authorization: `Bearer ${session?.access_token}` 
        }
      });
      if (response.ok) {
        if (currentChatId === chatId) {
          startNewChat();
        }
        fetchChats();
      }
    } catch (err) {
      console.error("Failed to delete chat:", err);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const sendMessage = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      role: "user",
      content: input,
      time: formatTime(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    setLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/chat`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.access_token}`
        },
        body: JSON.stringify({ 
          messages: [...messages, userMessage].map(m => ({ role: m.role, content: m.content })),
          chatId: currentChatId 
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.text,
            time: formatTime(),
          },
        ]);
        if (!currentChatId) {
          setCurrentChatId(data.chatId);
          fetchChats();
        }
        setUsage(data.usage);
      } else {
        throw new Error(data.error);
      }
    } catch (error: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `⚠️ **Error:** ${error.message || "Uplink failed."}`,
          time: formatTime(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const usagePercentage = usage ? Math.min((usage.used / usage.limit) * 100, 100) : 0;

  return (
    <div className="flex h-screen bg-transparent text-white font-sans antialiased overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden lg:flex w-80 flex-col bg-black/40 backdrop-blur-xl border-r border-white/10">
        <div className="p-8 flex flex-col h-full">
          <div className="flex items-center justify-between mb-12">
            <div className="flex items-center gap-3">
              <Link href="/">
                <div className="w-10 h-10 bg-black/40 border border-white/10 rounded-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-transform shadow-[0_0_15px_rgba(255,255,255,0.1)]">
                  <Bot className="text-white w-5 h-5" />
                </div>
              </Link>
              <span className="text-[24px] tracking-tight text-white font-bold" style={{ fontFamily: "var(--font-heading)" }}>
                Aether AI
              </span>
            </div>
          </div>

          <button 
            onClick={startNewChat}
            className="w-full py-4 px-6 bg-white/5 border border-white/10 hover:border-white/30 rounded-full text-white text-sm font-medium transition-all flex items-center justify-center gap-2 mb-8"
          >
            <Sparkles className="w-4 h-4 text-white" />
            New Chat
          </button>

          <div className="flex-1 overflow-y-auto space-y-2 mb-8 pr-2">
            <h3 className="text-xs font-bold text-white/40 uppercase tracking-[0.1em] mb-4 flex items-center gap-2">
              <History size={12} /> Recent Chats
            </h3>
            {chats.map((chat) => (
              <div key={chat.id} className="relative group flex items-center w-full">
                <button
                  onClick={() => loadChat(chat.id)}
                  className={`flex-1 text-left px-4 py-3 rounded-xl text-sm transition-all truncate pr-10 ${
                    currentChatId === chat.id ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {chat.title}
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); deleteChat(chat.id); }}
                  className="absolute right-2 opacity-0 group-hover:opacity-100 p-2 text-white/40 hover:text-red-400 transition-all hover:bg-white/10 rounded-lg"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>

          <div className="space-y-6">
            {/* Token Usage Card */}
            {usage && (
              <div className="p-4 bg-black/40 rounded-2xl border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white/40 uppercase tracking-[0.1em]">Token Usage</span>
                  <Zap size={14} className="text-white" />
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${usagePercentage}%` }}
                    className={`h-full ${usagePercentage > 90 ? 'bg-red-500' : 'bg-white'}`}
                  ></motion.div>
                </div>
                <div className="flex justify-between text-xs text-white/40">
                  <span>{usage.used} used</span>
                  <span>{usage.limit} limit</span>
                </div>
              </div>
            )}

            <button 
              onClick={handleSignOut}
              className="flex items-center gap-3 text-white/50 hover:text-red-400 transition-colors text-sm font-medium px-4"
            >
              <LogOut size={16} /> Log Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-transparent">
        {/* Header Pill */}
        <header className="h-20 bg-black/20 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-8 absolute top-0 w-full z-10">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse"></div>
              <div className="absolute inset-0 w-2.5 h-2.5 bg-green-400 rounded-full animate-ping opacity-40"></div>
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-white/60 uppercase tracking-[0.1em]">
                System Status: Online
              </span>
              <span className="text-xs text-white/40 truncate max-w-[200px]">
                User: {user.email}
              </span>
            </div>
          </div>
          <Cpu className="text-white/40 w-5 h-5" />
        </header>

        {/* Message Canvas */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-4 pt-24 pb-32 space-y-8"
        >
          <div className="max-w-4xl mx-auto">
            {fetchingChat ? (
              <div className="flex justify-center items-center h-64">
                <div className="w-12 h-12 border-4 border-white/10 border-t-white rounded-full animate-spin"></div>
              </div>
            ) : (
              <AnimatePresence mode="popLayout">
                {messages.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="py-40 text-center space-y-6"
                  >
                  <h2 className="text-4xl md:text-6xl text-white font-bold" style={{ fontFamily: "var(--font-heading)" }}>
                    How can I assist you today?
                  </h2>
                  <p className="text-white/40 text-sm tracking-[0.1em] uppercase font-bold">
                    Ready for {user.email?.split('@')[0]}
                  </p>
                </motion.div>
              ) : (
                (() => {
                  const markdownComponents: any = {
                    code({
                      node,
                      inline,
                      className,
                      children,
                      ...props
                    }: any) {
                      const match = /language-(\w+)/.exec(
                        className || "",
                      );
                      return !inline && match ? (
                        <div className="my-6 rounded-2xl overflow-hidden border border-white/10 bg-[#1e1e1e]">
                          <SyntaxHighlighter
                            style={vscDarkPlus}
                            language={match[1]}
                            PreTag="div"
                            {...props}
                          >
                            {String(children).replace(/\\n$/, "")}
                          </SyntaxHighlighter>
                        </div>
                      ) : (
                        <code
                          className="bg-white/10 px-2 py-0.5 rounded text-white font-mono text-sm border border-white/10"
                          {...props}
                        >
                          {children}
                        </code>
                      );
                    },
                    p: ({ children }: any) => (
                      <p className="mb-4 last:mb-0 leading-relaxed">
                        {children}
                      </p>
                    ),
                    li: ({ children }: any) => (
                      <li className="ml-4 mb-2 list-disc">
                        {children}
                      </li>
                    ),
                    strong: ({ children }: any) => (
                      <span className="text-white font-bold">
                        {children}
                      </span>
                    ),
                  };

                  return messages.map((m, i) => {
                  const parts = m.content.split(/(?:\n\n===INTERVENTION===\n\n|\n\n---\n\n(?=\*\*Aether \((?:Llama 3\.3|Grok|ChatGPT) Engine Intervention\):\*\*))/);
                  let primaryText = parts[0];
                  let interventionText = parts.length > 1 ? parts[1] : null;

                  // Strip the hardcoded tags so we can put them in the UI labels instead
                  primaryText = primaryText.replace(/^\*\*Aether \(Gemini Engine\):\*\*\n*/, '');
                  if (interventionText) {
                    interventionText = interventionText.replace(/^\*\*Aether \((?:Llama 3\.3|Grok|ChatGPT) Engine Intervention\):\*\*\n*(?:\*Wait, I strongly disagree with that!\* \n\n)?/, '');
                  }
                  
                  return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex flex-col mb-8 ${m.role === "user" ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`max-w-[90%] md:max-w-[80%] rounded-[2rem] px-6 py-5 transition-all ${
                        m.role === "user"
                          ? "bg-white/10 text-white font-medium border border-white/10"
                          : "bg-black/40 border border-white/5 text-white/90 prose prose-sm md:prose-base prose-invert max-w-none shadow-[0_0_20px_rgba(0,0,0,0.3)] backdrop-blur-xl"
                      }`}
                    >
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={markdownComponents}
                      >
                        {primaryText}
                      </ReactMarkdown>
                    </div>
                    
                    <span className="text-[10px] text-white/40 mt-3 px-4 font-bold uppercase tracking-[0.1em]">
                      {m.role === "user" ? "You" : (interventionText ? "Aether (Gemini Engine)" : "Aether")} {m.time ? `• ${m.time}` : ""}
                    </span>

                    {interventionText && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 }}
                        className="mt-6 max-w-[90%] md:max-w-[80%] rounded-[2rem] px-6 py-5 transition-all bg-[#48200A] border border-orange-500/30 text-white prose prose-sm md:prose-base prose-invert max-w-none shadow-[0_0_30px_rgba(249,115,22,0.15)] relative overflow-hidden"
                      >
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-red-500 opacity-50"></div>
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={markdownComponents}
                        >
                          {interventionText}
                        </ReactMarkdown>
                      </motion.div>
                    )}

                    {interventionText && (
                      <span className="text-[10px] text-orange-500/60 mt-3 px-4 font-bold uppercase tracking-[0.1em]">
                        Aether (Llama 3.3 Engine Intervention) {m.time ? `• ${m.time}` : ""}
                      </span>
                    )}
                  </motion.div>
                  );
                });
                })()
              )}
            </AnimatePresence>
            )}

            {loading && (
              <div className="flex justify-start mt-4">
                <div className="bg-black/40 border border-white/5 backdrop-blur-xl rounded-full px-6 py-4 shadow-sm">
                  <div className="flex gap-2">
                    <div className="w-2 h-2 bg-white/40 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-white/40 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                    <div className="w-2 h-2 bg-white/40 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Input Pill */}
        <div className="absolute bottom-0 w-full bg-gradient-to-t from-background via-background/90 to-transparent pt-10 pb-6 px-4">
          <form
            onSubmit={sendMessage}
            className="max-w-3xl mx-auto relative group"
          >
            <div className="relative">
              <textarea
                ref={textareaRef}
                className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl pl-6 pr-14 py-4 text-white outline-none focus:border-white/30 focus:bg-white/10 transition-all text-base placeholder:text-white/30 shadow-[0_0_20px_rgba(0,0,0,0.5)] resize-none block overflow-hidden"
                value={input}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
                  setInput(e.target.value);
                  e.target.style.height = 'auto';
                  e.target.style.height = `${Math.min(e.target.scrollHeight, 200)}px`;
                  if (e.target.scrollHeight > 200) {
                    e.target.style.overflowY = 'auto';
                  } else {
                    e.target.style.overflowY = 'hidden';
                  }
                }}
                onKeyDown={(e: React.KeyboardEvent<HTMLTextAreaElement>) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                rows={1}
                style={{ maxHeight: '200px' }}
                placeholder="Enter prompt..."
                autoFocus
              />
              <button
                type="submit"
                className="absolute right-2 bottom-2 w-10 h-10 bg-white text-black rounded-full hover:scale-105 active:scale-95 transition-all flex items-center justify-center disabled:bg-white/10 disabled:text-white/20 shadow-[0_0_10px_rgba(255,255,255,0.2)]"
                disabled={loading || !input.trim()}
              >
                <ArrowUp size={20} strokeWidth={2.5} />
              </button>
            </div>
          </form>
          <div className="flex justify-center gap-10 pt-4 opacity-40">
            <p className="text-[10px] uppercase tracking-[0.2em] text-white font-bold">Vision</p>
            <p className="text-[10px] uppercase tracking-[0.2em] text-white font-bold">Craft</p>
          </div>
        </div>
      </main>
    </div>
  );
}
