"use client";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";

function RegisterForm() {
    const searchParams = useSearchParams();
    const callbackUrl = searchParams?.get('callbackUrl') || '/';
    return (
        <div className="space-y-6">
            <button
                onClick={() => signIn('google', { callbackUrl })}
                className="w-full flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 px-4 rounded-lg transition shadow-sm">
                <img src="https://authjs.dev/img/providers/google.svg" alt="Google" className="w-5 h-5 bg-white rounded-full p-0.5" />
                Sign up with Google
            </button>
            <p className="text-sm text-slate-500">
                Already have an account?{' '}
                <Link href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="text-indigo-600 font-medium hover:underline">
                    Log in
                </Link>
            </p>
        </div>
    );
}

export default function CustomerRegister() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 font-inter p-4">
            <div className="bg-white p-8 md:p-10 rounded-2xl shadow-xl text-center max-w-sm w-full border border-slate-100">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2 font-display">Create Account</h1>
                    <p className="text-slate-500 text-sm">Join the NOVA platform to get stellar customer support and tools.</p>
                </div>
                <Suspense fallback={<div className="py-4 text-slate-400">Loading...</div>}>
                    <RegisterForm />
                </Suspense>
            </div>
        </div>
    );
}
