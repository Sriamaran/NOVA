import React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
        redirect("/admin/login");
    }

    const role = (session.user as any).role || 'super_admin';
    if (role !== "super_admin" && role !== "admin") {
        return (
            <div className="flex h-screen items-center justify-center bg-slate-50 text-slate-800">
                <div className="text-center p-8 bg-white rounded-xl shadow-lg border border-red-200">
                    <h2 className="text-2xl font-bold text-red-600 mb-2">Access Denied</h2>
                    <p className="text-slate-600">You must be logged in with an authorized Administrator account to view this page.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-slate-50 font-inter">
            <aside className="w-64 border-r border-slate-200 bg-white flex flex-col shadow-sm z-10">
                <div className="p-6 border-b border-slate-100">
                    <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-slate-800 to-slate-900 bg-clip-text text-transparent font-display">NOVA Admin</h1>
                    <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-wider">{role.replace('_', ' ')}</p>
                </div>
                <nav className="flex-1 px-4 space-y-2 py-6">
                    <Link href="/admin" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-100 text-slate-700 font-medium transition">
                        Overview
                    </Link>
                    <Link href="/admin/knowledge" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-100 text-slate-700 font-medium transition">
                        Knowledge Base
                    </Link>
                    <Link href="/admin/analytics" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-100 text-slate-700 font-medium transition">
                        Analytics
                    </Link>
                    <Link href="/admin/queue" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-100 text-slate-700 font-medium transition relative">
                        Escalation Queue
                        <span className="absolute right-3 top-3 w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                    </Link>
                </nav>
                <div className="p-4 border-t border-slate-100">
                    <div className="flex items-center gap-3 mb-4">
                        <img src={session.user.image || ''} alt="Profile" className="w-10 h-10 rounded-full border border-slate-200" />
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-slate-800 truncate">{session.user.name}</p>
                            <p className="text-xs text-slate-500 truncate">{session.user.email}</p>
                        </div>
                    </div>
                    <LogoutButton />
                </div>
            </aside>
            <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
                <div className="p-8">
                    {children}
                </div>
            </main>
        </div>
    );
}
