"use client";
import React, { useEffect, useState } from "react";
import Pusher from "pusher-js";
import { Clock, AlertTriangle, MessageCircle, X } from "lucide-react";

type EscalationData = {
    id: string;
    userName: string;
    userImage: string;
    department: string;
    timestamp: string;
    preview: string;
    messages?: Array<{ role: string, content: string }>;
};

export default function EscalationQueue() {
    const [queue, setQueue] = useState<EscalationData[]>([]);
    const [transcriptModal, setTranscriptModal] = useState<EscalationData | null>(null);

    const hydrateQueue = () => {
        fetch('/api/queue').then(r => r.json()).then(data => {
            setQueue(data.map((c: any) => ({
                id: c.id,
                userName: c.userName || 'Customer',
                userImage: c.userImage || '',
                department: c.department,
                timestamp: c.updatedAt,
                preview: c.messages?.[c.messages.length - 1]?.content || "",
                messages: c.messages
            })));
        }).catch(console.error);
    };

    useEffect(() => {
        hydrateQueue();

        const pusher = new Pusher(process.env.NEXT_PUBLIC_PUSHER_APP_KEY!, {
            cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!
        });

        const channel = pusher.subscribe('admin-channel');
        channel.bind('new-escalation', () => {
            hydrateQueue();
        });

        return () => {
            pusher.unsubscribe('admin-channel');
        };
    }, []);

    const removeEscalation = async (id: string) => {
        setQueue(queue.filter(q => q.id !== id));
        await fetch('/api/queue', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, action: 'claim' })
        });
    };

    const resolveEscalation = async (id: string) => {
        setQueue(queue.filter(q => q.id !== id));
        await fetch('/api/queue', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, action: 'resolve' })
        });
    };

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-semibold text-slate-800 mb-1">Live Escalation Queue</h2>
                <p className="text-slate-500 text-sm">Real-time alerts for customer requests requiring human intervention.</p>
            </div>

            <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-red-500" />
                        <span className="font-medium text-slate-700">Active Requests ({queue.length})</span>
                    </div>
                </div>

                <div className="divide-y divide-slate-100">
                    {queue.length === 0 ? (
                        <div className="p-10 flex flex-col items-center justify-center text-slate-400">
                            <MessageCircle className="w-10 h-10 mb-4 opacity-50" />
                            <p>Queue is empty. Waiting for escalations...</p>
                        </div>
                    ) : (
                        queue.map(req => (
                            <div key={req.id} className="p-5 flex items-start gap-4 hover:bg-slate-50 transition">
                                <img src={req.userImage || ''} alt="User" className="w-10 h-10 rounded-full border border-slate-200" />
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between mb-1">
                                        <h4 className="font-semibold text-slate-800 truncate">{req.userName}</h4>
                                        <span className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full"><Clock className="w-3.5 h-3.5" /> Waiting</span>
                                    </div>
                                    <div className="text-xs text-slate-500 mb-2 truncate">Department: <span className="font-medium">{req.department}</span> • {new Date(req.timestamp).toLocaleTimeString()}</div>
                                    <p className="text-sm text-slate-600 bg-slate-100 p-3 rounded-lg border border-slate-200 italic line-clamp-2">
                                        "{req.preview}"
                                    </p>
                                    <div className="mt-4 flex gap-3">
                                        <button onClick={() => removeEscalation(req.id)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 rounded-md text-sm font-medium transition shadow-sm">
                                            Claim Ticket
                                        </button>
                                        <button onClick={() => setTranscriptModal(req)} className="bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 px-4 py-1.5 rounded-md text-sm font-medium transition shadow-sm">
                                            View Transcript
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {transcriptModal && (
                <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden">
                        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                            <h3 className="font-bold text-slate-800">Transcript: {transcriptModal.userName}</h3>
                            <button onClick={() => setTranscriptModal(null)} className="text-slate-400 hover:text-slate-700 transition"><X className="w-5 h-5" /></button>
                        </div>
                        <div className="p-4 flex-1 overflow-y-auto space-y-4">
                            {transcriptModal.messages?.map((msg, i) => (
                                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`px-4 py-2 rounded-lg max-w-[80%] text-sm ${msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-800'}`}>
                                        <p className="whitespace-pre-wrap">{msg.content}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center gap-3">
                            <input
                                type="text"
                                placeholder="Type immediate response to customer (ENTER to send)..."
                                className="flex-1 border rounded-lg px-4 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-500 shadow-inner"
                                onKeyDown={e => {
                                    if (e.key === 'Enter') {
                                        const val = e.currentTarget.value;
                                        if (!val.trim()) return;
                                        e.currentTarget.value = '';
                                        fetch('/api/agent/reply', {
                                            method: 'POST',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({ conversationId: transcriptModal.id, content: val })
                                        });
                                        setTranscriptModal({ ...transcriptModal, messages: [...(transcriptModal.messages || []), { role: 'assistant', content: '[Human Agent] ' + val }] });
                                    }
                                }}
                            />
                            <button onClick={() => { removeEscalation(transcriptModal.id); setTranscriptModal(null); }} className="bg-indigo-600 text-white px-6 py-2 rounded-md font-medium hover:bg-indigo-700 transition flex-shrink-0">
                                Claim Ticket
                            </button>
                            <button onClick={() => { resolveEscalation(transcriptModal.id); setTranscriptModal(null); }} className="bg-emerald-500 text-white px-6 py-2 rounded-md font-medium hover:bg-emerald-600 transition flex-shrink-0 flex items-center gap-1.5">
                                Mark as Resolved
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
