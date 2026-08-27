"use client";

import React, { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import Pusher from "pusher-js";
import { Send, Bot, AlertTriangle, MessageSquare, Plus, Clock, LogOut, ThumbsUp, ThumbsDown, Trash2 } from "lucide-react";

type Message = { id?: string; role: "user" | "assistant"; content: string; rating?: string };

const departmentSuggestions: Record<string, string[]> = {
    'Sales': ["What are your pricing plans?", "Can I upgrade my account?", "Do you offer refunds?"],
    'Billing': ["How do I update my credit card?", "Where are my invoices?", "Cancel my subscription"],
    'Tech': ["I can't log in", "System is slow", "How do I reset my password?"],
    'HR': ["Holiday schedule", "Onboarding process", "Benefits overview"],
    'General': ["What are your business hours?", "Where is your office located?", "Contact support"]
};

export default function ChatWidget() {
    const { data: session } = useSession();
    const [department, setDepartment] = useState<string | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [escalated, setEscalated] = useState(false);
    const [conversationId, setConversationId] = useState<string | null>(null);
    const [history, setHistory] = useState<any[]>([]);

    useEffect(() => {
        if (session?.user) {
            fetch('/api/chat/history').then(r => r.json()).then(setHistory).catch(console.error);
        }
    }, [session]);

    useEffect(() => {
        if (!conversationId) return;

        const pusher = new Pusher(process.env.NEXT_PUBLIC_PUSHER_APP_KEY!, {
            cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!
        });

        const channel = pusher.subscribe(`customer-${conversationId}`);
        channel.bind('agent-reply', (data: any) => {
            setMessages(prev => [...prev, data]);
            setLoading(false); // Instantly unlock form block if AI was somehow stuck
        });

        return () => {
            pusher.unsubscribe(`customer-${conversationId}`);
        };
    }, [conversationId]);

    if (!session?.user) return <div className="p-10 text-center font-inter">Authenticating...</div>;

    const startNew = () => {
        setConversationId(null);
        setMessages([]);
        setDepartment(null);
        setEscalated(false);
    };

    const loadConversation = (convo: any) => {
        setConversationId(convo.id);
        setDepartment(convo.department);
        setMessages(convo.messages.map((m: any) => ({ id: m.id, role: m.role, content: m.content, rating: m.rating })));
        setEscalated(convo.status === 'escalated' || convo.status === 'claimed');
    };

    const deleteConversation = async (id: string) => {
        if (!confirm("Are you sure you want to delete this ticket?")) return;
        setHistory(prev => prev.filter(c => c.id !== id));
        if (conversationId === id) startNew();
        await fetch(`/api/chat/history/${id}`, { method: 'DELETE' }).catch(console.error);
    };

    const sendMessageText = async (text: string) => {
        if (!text.trim() || loading || escalated) return;

        const newMsg: Message = { role: "user", content: text };
        const updatedTranscript = [...messages, newMsg];
        setMessages(updatedTranscript);
        setInput("");
        setLoading(true);

        try {
            const res = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ messages: updatedTranscript, department, conversationId })
            });
            const data = await res.json();

            if (!res.ok) {
                setMessages(prev => [...prev, { id: 'error', role: "assistant", content: data.error || "System is facing a temporary connectivity issue." }]);
                return;
            }

            if (data.conversationId && !conversationId) {
                setConversationId(data.conversationId);
                fetch('/api/chat/history').then(r => r.json()).then(setHistory).catch(console.error);
            }
            setMessages(prev => [...prev, { id: data.messageId, role: "assistant", content: data.content }]);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const sendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        sendMessageText(input);
    };

    const rateMessage = async (msgId: string | undefined, option: string) => {
        if (!msgId) return;
        setMessages(prev => prev.map(m => m.id === msgId ? { ...m, rating: option } : m));

        setHistory(prev => prev.map(convo => {
            if (convo.id === conversationId) {
                return {
                    ...convo,
                    messages: convo.messages.map((m: any) => m.id === msgId ? { ...m, rating: option } : m)
                };
            }
            return convo;
        }));

        await fetch(`/api/messages/${msgId}/rate`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ rating: option })
        }).catch(console.error);
    };

    const handleEscalate = async () => {
        setEscalated(true);
        try {
            await fetch("/api/escalate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ transcript: messages, department, conversationId })
            });
            setMessages(prev => [...prev, { role: "assistant", content: "Your request has been escalated. Estimated wait time: 5-10 minutes." }]);
            fetch('/api/chat/history').then(r => r.json()).then(setHistory).catch(console.error);
        } catch (e) {
            setEscalated(false);
        }
    };

    return (
        <div className="flex h-screen bg-slate-50 font-inter">
            {/* Sidebar History */}
            <aside className="w-72 bg-white border-r border-slate-200 flex flex-col">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <h2 className="font-semibold text-slate-800">Your Tickets</h2>
                    <button onClick={startNew} className="p-1.5 hover:bg-slate-100 rounded text-slate-600 transition" title="Start New Chat">
                        <Plus className="w-5 h-5" />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto p-3 space-y-2">
                    {history.map(convo => (
                        <button key={convo.id} onClick={() => loadConversation(convo)} className={`w-full text-left p-3 rounded-lg border transition group ${conversationId === convo.id ? 'bg-indigo-50 border-indigo-200' : 'bg-white border-slate-100 hover:border-slate-300'}`}>
                            <div className="flex justify-between items-start mb-1">
                                <h3 className="text-sm font-semibold text-slate-800 truncate pr-2">{convo.department} Support</h3>
                                <div className="flex items-center gap-1.5">
                                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-sm ${convo.status === 'escalated' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>{convo.status.toUpperCase()}</span>
                                    <div onClick={(e) => { e.stopPropagation(); deleteConversation(convo.id); }} className="text-red-400 hover:text-red-600 transition opacity-0 group-hover:opacity-100 p-0.5" title="Delete Ticket">
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </div>
                                </div>
                            </div>
                            <p className="text-xs text-slate-500 truncate">{convo.messages[0]?.content || "New conversation"}</p>
                        </button>
                    ))}
                    {history.length === 0 && (
                        <div className="text-center p-6 text-slate-400 text-sm">No recent conversations.</div>
                    )}
                </div>
                <div className="p-4 border-t border-slate-200 mt-auto bg-slate-50">
                    <div className="flex items-center gap-3 mb-3">
                        <img src={session?.user?.image || ''} alt="Profile" className="w-8 h-8 rounded-full border border-slate-300" />
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-slate-800 truncate">{session?.user?.name}</p>
                            <p className="text-[10px] text-slate-500 truncate">{session?.user?.email}</p>
                        </div>
                    </div>
                    <a href="/api/auth/signout?callbackUrl=/login" className="w-full flex items-center justify-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-100 py-2 rounded-lg transition shadow-sm">
                        <LogOut className="w-4 h-4" /> Sign Out
                    </a>
                </div>
            </aside>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col min-w-0">
                {!department ? (
                    <div className="flex-1 flex items-center justify-center p-6">
                        <div className="max-w-md w-full bg-white rounded-xl shadow-sm border border-slate-200 p-8">
                            <h2 className="text-2xl font-semibold mb-6 flex items-center justify-between">
                                Start a New Ticket
                                <img src={session.user.image || ''} className="w-8 h-8 rounded-full" alt="Profile" />
                            </h2>
                            <p className="text-slate-500 mb-4">Please select the department you need help from.</p>
                            <div className="grid grid-cols-1 gap-3">
                                {['Sales', 'Billing', 'Tech', 'HR', 'General'].map(dept => (
                                    <button
                                        key={dept}
                                        onClick={() => setDepartment(dept)}
                                        className="border border-slate-200 rounded-lg py-3 px-4 hover:border-indigo-500 hover:text-indigo-600 transition text-left font-medium"
                                    >
                                        {dept} Support
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : (
                    <>
                        <header className="bg-white border-b border-slate-200 py-4 px-6 flex items-center justify-between shadow-sm">
                            <div className="flex items-center gap-4">
                                <MessageSquare className="w-5 h-5 text-indigo-600" />
                                <div>
                                    <h1 className="font-bold text-lg text-slate-800">NOVA Virtual Agent</h1>
                                    <p className="text-xs text-slate-500 font-medium">{department} Department</p>
                                </div>
                            </div>
                            <button onClick={startNew} className="text-sm font-medium text-slate-600 hover:text-indigo-700 bg-white border border-slate-200 hover:bg-indigo-50 px-3 py-1.5 rounded-lg transition shadow-sm">
                                Change Department
                            </button>
                        </header>

                        <main className="flex-1 overflow-y-auto p-6 space-y-6">
                            {messages.map((msg, i) => (
                                <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    {msg.role === 'assistant' && (
                                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex flex-shrink-0 items-center justify-center">
                                            <Bot className="w-5 h-5" />
                                        </div>
                                    )}
                                    <div className={`max-w-[70%] rounded-xl px-5 py-3 shadow-sm ${msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-700'}`}>
                                        <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.content}</p>

                                        {msg.role === 'assistant' && msg.id && (
                                            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between pointer-events-auto">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => rateMessage(msg.id, 'helpful')}
                                                        className={`p-1.5 rounded-md transition ${msg.rating === 'helpful' ? 'bg-emerald-100 text-emerald-600' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'}`}>
                                                        <ThumbsUp className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                        onClick={() => rateMessage(msg.id, 'unhelpful')}
                                                        className={`p-1.5 rounded-md transition ${msg.rating === 'unhelpful' ? 'bg-red-100 text-red-600' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'}`}>
                                                        <ThumbsDown className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>

                                                {!escalated && i === messages.length - 1 && (
                                                    <button onClick={handleEscalate} className="text-xs flex items-center gap-1.5 font-medium text-amber-600 hover:text-amber-700 transition bg-amber-50 px-2 py-1.5 rounded pr-3 cursor-pointer">
                                                        <AlertTriangle className="w-3.5 h-3.5" /> Talk to a human
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                            {loading && (
                                <div className="flex gap-4">
                                    <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center animate-pulse"><Bot className="w-5 h-5" /></div>
                                    <div className="bg-white border border-slate-200 px-5 py-3 rounded-xl flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-slate-300 animate-bounce"></span><span className="w-2 h-2 rounded-full bg-slate-300 animate-bounce delay-75"></span><span className="w-2 h-2 rounded-full bg-slate-300 animate-bounce delay-150"></span></div>
                                </div>
                            )}
                        </main>

                        <div className="bg-white border-t border-slate-200 flex flex-col p-4">
                            {!escalated && messages.length === 0 && departmentSuggestions[department] && (
                                <div className="flex gap-2 flex-wrap mb-4 px-2">
                                    {departmentSuggestions[department].map(pill => (
                                        <button
                                            key={pill}
                                            onClick={() => sendMessageText(pill)}
                                            disabled={loading}
                                            className="text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-full px-4 py-2 transition"
                                        >
                                            {pill}
                                        </button>
                                    ))}
                                </div>
                            )}

                            {escalated ? (
                                <div className="py-3 flex items-center justify-center gap-2 text-amber-700 bg-amber-50 rounded-lg font-medium border border-amber-200">
                                    <Clock className="w-5 h-5" /> Your request has been escalated. Please wait for an Agent.
                                </div>
                            ) : (
                                <form onSubmit={sendMessage} className="flex items-center gap-3">
                                    <input
                                        type="text"
                                        value={input}
                                        onChange={e => setInput(e.target.value)}
                                        placeholder="Type your question..."
                                        className="flex-1 border border-slate-300 rounded-full px-6 py-3.5 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition shadow-sm text-sm"
                                    />
                                    <button type="submit" disabled={!input.trim() || loading} className="w-12 h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center hover:bg-indigo-700 disabled:opacity-50 transition shadow-md flex-shrink-0">
                                        <Send className="w-5 h-5" />
                                    </button>
                                </form>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
