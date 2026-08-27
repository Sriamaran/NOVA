import React from "react";
import { prisma } from "@/lib/prisma";

export default async function UsersPage() {
    const users = await prisma.user.findMany({
        orderBy: { email: 'asc' }
    });

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-semibold text-slate-800 mb-1">User Management</h2>
                <p className="text-slate-500 text-sm">View all registered users and their assigned roles in N.O.V.A.</p>
            </div>

            <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm text-slate-600">
                    <thead className="bg-slate-50 text-slate-700 border-b border-slate-100 text-xs uppercase font-semibold tracking-wider">
                        <tr>
                            <th className="px-6 py-4">User</th>
                            <th className="px-6 py-4">Email</th>
                            <th className="px-6 py-4">Role</th>
                            <th className="px-6 py-4 text-right">ID</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {users.map(u => (
                            <tr key={u.id} className="hover:bg-slate-50 transition">
                                <td className="px-6 py-4 whitespace-nowrap flex items-center gap-3">
                                    <img src={u.image || ''} className="w-8 h-8 rounded-full border border-slate-200" alt="Avatar" />
                                    <span className="font-medium text-slate-800">{u.name || 'Unknown'}</span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">{u.email}</td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${u.role === 'customer' ? 'bg-slate-100 text-slate-700' :
                                            u.role === 'agent' ? 'bg-blue-50 text-blue-700' :
                                                u.role === 'admin' ? 'bg-amber-50 text-amber-700' :
                                                    'bg-purple-50 text-purple-700'
                                        }`}>
                                        {u.role.toUpperCase()}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-xs font-mono text-slate-400">{u.id}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
