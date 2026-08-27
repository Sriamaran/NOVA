"use client";

import React, { useEffect, useState } from "react";
import { Users, MessageSquare, AlertTriangle, CheckCircle, ThumbsUp, ThumbsDown } from "lucide-react";

export default function AnalyticsDashboard() {
    const [stats, setStats] = useState<any>(null);

    useEffect(() => {
        fetch('/api/analytics').then(r => r.json()).then(setStats).catch(console.error);
    }, []);

    if (!stats || stats.error) return <div className="p-10 flex text-slate-400 justify-center">Loading advanced telemetrics...</div>;

    const totalRated = stats.helpful + stats.unhelpful;
    const approvalRating = totalRated > 0 ? Math.round((stats.helpful / totalRated) * 100) : 0;

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-semibold text-slate-800 mb-1">AI Performance Analytics</h2>
                <p className="text-slate-500 text-sm">Real-time metrics tracking deflection rates and user satisfaction natively.</p>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <Users className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-xs text-slate-500 uppercase font-semibold">Registered Accounts</p>
                        <p className="text-2xl font-bold text-slate-800">{stats.users}</p>
                    </div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <MessageSquare className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-xs text-slate-500 uppercase font-semibold">Total Messages</p>
                        <p className="text-2xl font-bold text-slate-800">{stats.messages}</p>
                    </div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <AlertTriangle className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-xs text-slate-500 uppercase font-semibold">Live Escalations</p>
                        <p className="text-2xl font-bold text-slate-800">{stats.escalated}</p>
                    </div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <CheckCircle className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-xs text-slate-500 uppercase font-semibold">Resolved By Staff</p>
                        <p className="text-2xl font-bold text-slate-800">{stats.claimed}</p>
                    </div>
                </div>
            </div>

            {/* Graphical representation rows */}
            <div className="grid grid-cols-2 gap-6 mt-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="font-semibold text-slate-800 mb-6">User Satisfaction Rating</h3>
                    <div className="flex items-center justify-center flex-col pb-4">
                        <div className="text-6xl font-bold text-emerald-500 mb-2">{approvalRating}%</div>
                        <p className="text-sm text-slate-500 font-medium tracking-wide border-b border-t py-2 border-slate-100 border-dashed w-full text-center">AVERAGE RAG ACCURACY</p>
                    </div>
                    <div className="flex items-center justify-between mt-4 px-4">
                        <div className="flex items-center gap-2 text-slate-700 font-medium">
                            <div className="bg-emerald-100 p-2 text-emerald-600 rounded-md"><ThumbsUp className="w-4 h-4" /></div>
                            {stats.helpful} Helpful
                        </div>
                        <div className="flex items-center gap-2 text-slate-700 font-medium">
                            <div className="bg-red-100 p-2 text-red-600 rounded-md"><ThumbsDown className="w-4 h-4" /></div>
                            {stats.unhelpful} Unhelpful
                        </div>
                    </div>
                    {totalRated > 0 && (
                        <div className="w-full h-3 bg-slate-100 rounded-full mt-6 overflow-hidden flex">
                            <div className="h-full bg-emerald-500" style={{ width: `${Math.round((stats.helpful / totalRated) * 100)}%` }}></div>
                            <div className="h-full bg-red-400" style={{ width: `${Math.round((stats.unhelpful / totalRated) * 100)}%` }}></div>
                        </div>
                    )}
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="font-semibold text-slate-800 mb-6">Department Deflection Spread</h3>
                    <div className="space-y-4">
                        {(stats.departments || []).map((d: any, idx: number) => {
                            const maxVal = Math.max(...(stats.departments || []).map((x: any) => x.value)) || 1;
                            const percentage = (d.value / maxVal) * 100;
                            return (
                                <div key={idx} className="flex flex-col gap-1.5">
                                    <div className="flex justify-between text-sm font-medium text-slate-700">
                                        <span>{d.name} Support</span>
                                        <span>{d.value}</span>
                                    </div>
                                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                        <div className="h-full bg-indigo-500 rounded-full transition-all duration-1000" style={{ width: `${percentage}%` }}></div>
                                    </div>
                                </div>
                            );
                        })}
                        {(!stats.departments || stats.departments.length === 0) && (
                            <p className="text-sm text-slate-400 text-center py-4">No data generated yet.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
