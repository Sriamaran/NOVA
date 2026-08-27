import React from "react";
import { prisma } from "@/lib/prisma";
import { Layers, Database, MessageSquare, AlertCircle, ArrowUpRight } from "lucide-react";

export default async function AdminOverview() {
    const totalDocs = await prisma.document.count();
    const totalChunks = await prisma.documentChunk.count();
    const totalConvos = await prisma.conversation.count();
    const escalatedConvos = await prisma.conversation.count({ where: { status: "escalated" } });

    const stats = [
        { title: "Processed Documents", value: totalDocs, icon: Layers, color: "text-blue-600", bg: "bg-blue-100" },
        { title: "Vector Embeddings", value: totalChunks, icon: Database, color: "text-indigo-600", bg: "bg-indigo-100" },
        { title: "Active AI Sessions", value: totalConvos, icon: MessageSquare, color: "text-emerald-600", bg: "bg-emerald-100" },
        { title: "Human Escalations", value: escalatedConvos, icon: AlertCircle, color: "text-rose-600", bg: "bg-rose-100" }
    ];

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">System Overview</h2>
                <p className="text-slate-500 mt-1">Real-time pulse of your N.O.V.A. AI Platform resources.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                    <div key={i} className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex flex-col hover:shadow-md transition">
                        <div className="flex justify-between items-start mb-4">
                            <div className={`p-3 rounded-xl ${stat.bg}`}>
                                <stat.icon className={`w-6 h-6 ${stat.color}`} />
                            </div>
                            <span className="flex items-center text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                                +12% <ArrowUpRight className="w-3 h-3 ml-0.5" />
                            </span>
                        </div>
                        <h3 className="text-3xl font-display font-bold text-slate-800">{stat.value.toLocaleString()}</h3>
                        <p className="text-sm font-medium text-slate-500 uppercase tracking-wide mt-1">{stat.title}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Getting Started Guide */}
                <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Quick Start Guide</h3>
                    <ul className="space-y-4">
                        <li className="flex gap-4">
                            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-sm">1</div>
                            <div>
                                <h4 className="font-semibold text-slate-800">Upload Intelligence</h4>
                                <p className="text-sm text-slate-500">Navigate to Knowledge Base to convert your PDFs into high-dimensional vectors.</p>
                            </div>
                        </li>
                        <li className="flex gap-4">
                            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-sm">2</div>
                            <div>
                                <h4 className="font-semibold text-slate-800">Route Customers</h4>
                                <p className="text-sm text-slate-500">Deploy the Chat Widget across your multi-department platform to begin autonomous routing.</p>
                            </div>
                        </li>
                        <li className="flex gap-4">
                            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-sm">3</div>
                            <div>
                                <h4 className="font-semibold text-slate-800">Monitor Escalations</h4>
                                <p className="text-sm text-slate-500">Watch the Queue for real-time WebSocket signals when the AI flags human intervention.</p>
                            </div>
                        </li>
                    </ul>
                </div>

                {/* System Diagnostics */}
                <div className="bg-slate-900 rounded-xl p-6 border border-slate-800 shadow-sm text-white">
                    <h3 className="text-lg font-bold mb-4">Core Subsystems</h3>
                    <div className="space-y-3">
                        <div className="flex justify-between items-center p-3 rounded-lg bg-slate-800/50">
                            <span className="text-sm font-medium">PostgreSQL (Matrix Engine)</span>
                            <span className="flex items-center gap-2 text-emerald-400 text-sm font-medium"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> Online</span>
                        </div>
                        <div className="flex justify-between items-center p-3 rounded-lg bg-slate-800/50">
                            <span className="text-sm font-medium">Google GenAI (Neural Layer)</span>
                            <span className="flex items-center gap-2 text-emerald-400 text-sm font-medium"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> Online</span>
                        </div>
                        <div className="flex justify-between items-center p-3 rounded-lg bg-slate-800/50">
                            <span className="text-sm font-medium">Pusher (WebSockets)</span>
                            <span className="flex items-center gap-2 text-emerald-400 text-sm font-medium"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> Online</span>
                        </div>
                        <div className="flex justify-between items-center p-3 rounded-lg bg-slate-800/50">
                            <span className="text-sm font-medium">NextAuth.js (Security)</span>
                            <span className="flex items-center gap-2 text-emerald-400 text-sm font-medium"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> Active</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
