"use client";
import React from "react";
import { useRouter } from "next/navigation";

export default function DepartmentSelect({ selectedDept }: { selectedDept: string }) {
    const router = useRouter();
    return (
        <select
            className="bg-white border text-sm border-slate-300 text-slate-700 rounded-lg py-2 px-4 shadow-sm outline-none"
            value={selectedDept}
            onChange={(e) => router.push(`/admin/knowledge?dept=${e.target.value}`)}
        >
            <option value="Sales">Sales Context</option>
            <option value="Billing">Billing Context</option>
            <option value="Tech">Technical Support Context</option>
            <option value="HR">HR Context</option>
            <option value="General">General Context</option>
        </select>
    );
}
