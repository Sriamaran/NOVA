import React from "react";
import { prisma } from "@/lib/prisma";
import FileUploadZone from "./FileUploadZone";
import { FileText, Trash2, CheckCircle2, Clock, AlertTriangle } from "lucide-react";
import { revalidatePath } from "next/cache";
import DepartmentSelect from "./DepartmentSelect";

async function deleteDocument(formData: FormData) {
    "use server";
    const id = formData.get("id") as string;
    await prisma.document.delete({ where: { id } });
    revalidatePath("/admin/knowledge");
}

export default async function KnowledgeBasePage({ searchParams }: { searchParams: Promise<{ dept?: string }> }) {
    const resolvedParams = await searchParams;
    const selectedDept = resolvedParams.dept || "Sales";

    const documents = await prisma.document.findMany({
        where: { department: selectedDept },
        orderBy: { updatedAt: "desc" },
        include: {
            _count: {
                select: { chunks: true }
            }
        }
    });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-semibold text-slate-800 mb-1">Knowledge Base</h2>
                    <p className="text-slate-500 text-sm">Manage department-specific intelligence indices.</p>
                </div>
                <DepartmentSelect selectedDept={selectedDept} />
            </div>

            <FileUploadZone targetDepartment={selectedDept} />

            <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden mt-6">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
                        <tr>
                            <th className="px-6 py-4 font-medium">Document Name</th>
                            <th className="px-6 py-4 font-medium">Chunks</th>
                            <th className="px-6 py-4 font-medium">Status</th>
                            <th className="px-6 py-4 font-medium text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {documents.length === 0 ? (
                            <tr><td colSpan={4} className="px-6 py-8 text-center text-slate-500">No documents found for this department.</td></tr>
                        ) : documents.map(doc => (
                            <tr key={doc.id} className="hover:bg-slate-50 transition">
                                <td className="px-6 py-4 flex items-center gap-3 font-medium text-slate-700">
                                    <FileText className="w-5 h-5 text-indigo-400" />
                                    {doc.name}
                                </td>
                                <td className="px-6 py-4 text-slate-500">
                                    {doc._count.chunks} chunks
                                </td>
                                <td className="px-6 py-4">
                                    {doc.status === 'indexed' && <span className="flex items-center gap-1.5 text-emerald-600"><CheckCircle2 className="w-4 h-4" /> Indexed</span>}
                                    {doc.status === 'processing' && <span className="flex items-center gap-1.5 text-amber-500"><Clock className="w-4 h-4" /> Processing</span>}
                                    {doc.status === 'failed' && <span className="flex items-center gap-1.5 text-red-500"><AlertTriangle className="w-4 h-4" /> Failed</span>}
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <form action={deleteDocument}>
                                        <input type="hidden" name="id" value={doc.id} />
                                        <button type="submit" className="text-red-500 hover:text-red-700 p-1 rounded-md transition" title="Delete Index">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </form>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
