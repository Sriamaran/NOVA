"use client";
import { signIn } from "next-auth/react";

export default function AdminLogin() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 font-inter">
            <div className="bg-white p-10 rounded-xl shadow-xl text-center max-w-md w-full border border-slate-200">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-900 bg-clip-text text-transparent font-display tracking-tight">NOVA Corporate</h1>
                    <p className="text-slate-500 mt-2">Authorized Personnel Only</p>
                </div>
                <button
                    onClick={() => signIn('google', { callbackUrl: '/admin' })}
                    className="w-full flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3.5 px-4 rounded-lg transition shadow-md">
                    <img src="https://authjs.dev/img/providers/google.svg" alt="Google" className="w-5 h-5 bg-white rounded-full p-0.5" />
                    Sign in with Corporate Google
                </button>
                <div className="mt-6 text-xs text-slate-400">
                    Access is strictly monitored and gated to allowed domains.
                </div>
            </div>
        </div>
    );
}
