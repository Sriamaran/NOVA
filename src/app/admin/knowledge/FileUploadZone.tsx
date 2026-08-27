"use client";

import React, { useRef, useState } from "react";
import { UploadCloud, CheckCircle, AlertTriangle } from "lucide-react";
import { useRouter } from "next/navigation";

export default function FileUploadZone({ targetDepartment }: { targetDepartment: string }) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);
    const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
    const router = useRouter();

    const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        setStatus("idle");
        const formData = new FormData();
        formData.append("file", file);
        formData.append("department", targetDepartment);

        try {
            const res = await fetch("/api/documents", {
                method: "POST",
                body: formData
            });
            if (res.ok) {
                setStatus("success");
                router.refresh();
            } else {
                setStatus("error");
            }
        } catch {
            setStatus("error");
        } finally {
            setUploading(false);
            if (inputRef.current) inputRef.current.value = "";
        }
    };

    return (
        <div className="border-2 border-dashed border-slate-300 rounded-xl bg-slate-50/50 flex flex-col items-center justify-center p-8 transition-colors hover:bg-slate-50 hover:border-indigo-400 mt-6 relative overflow-hidden">
            <input type="file" ref={inputRef} onChange={handleFile} accept=".pdf,.txt,.docx" className="hidden" />

            <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-4">
                <UploadCloud className="w-6 h-6" />
            </div>

            <h3 className="text-slate-800 font-semibold mb-1">Drag & Drop knowledge file</h3>
            <p className="text-slate-500 text-sm mb-4">Support PDF, DOCX, and TXT files up to 10MB</p>

            <button
                onClick={() => inputRef.current?.click()}
                disabled={uploading}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium py-2 px-6 rounded-lg transition shadow-sm"
            >
                {uploading ? "Extracting & Indexing..." : `Select File for ${targetDepartment}`}
            </button>

            {status === "success" && <p className="text-emerald-600 text-sm font-medium mt-4 flex items-center gap-2"><CheckCircle className="w-4 h-4" /> Successfully indexed to database!</p>}
            {status === "error" && <p className="text-red-500 text-sm font-medium mt-4 flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Processing failed.</p>}
        </div>
    );
}
