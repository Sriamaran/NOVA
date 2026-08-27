"use client";
import React from "react";
import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export default function LogoutButton() {
    return (
        <a
            href="/api/auth/signout?callbackUrl=/login"
            className="w-full flex items-center justify-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 py-2 rounded-lg transition"
        >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
        </a>
    );
}
