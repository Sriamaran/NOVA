"use client";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";

function LoginForm() {
    const searchParams = useSearchParams();
    const callbackUrl = searchParams?.get('callbackUrl') || '/';
    return (
        <div className="space-y-6">
            <button
                onClick={() => signIn('google', { callbackUrl })}
                className="w-full flex items-center justify-center gap-3 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium py-3 px-4 rounded-lg transition shadow-sm">
                <img src="https://authjs.dev/img/providers/google.svg" alt="Google" className="w-5 h-5" />
                Sign in with Google
            </button>
            <p className="text-sm text-slate-500">
                Don't have an account?{' '}
                <Link href={`/register?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="text-indigo-600 font-medium hover:underline">
                    Register here
                </Link>
            </p>
        </div>
    );
}

export default function CustomerLogin() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 font-inter p-4">
            <div className="bg-white p-8 md:p-10 rounded-2xl shadow-xl text-center max-w-sm w-full border border-slate-100">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2 font-display">NOVA Login</h1>
                    <p className="text-slate-500 text-sm">Welcome back! Please sign in to your account.</p>
                </div>
                <Suspense fallback={<div className="py-4 text-slate-400">Loading...</div>}>
                    <LoginForm />
                </Suspense>
            </div>
        </div>
    );
}
