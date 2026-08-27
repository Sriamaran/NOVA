import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function DELETE(req: Request, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const convo = await prisma.conversation.findUnique({ where: { id: params.id } });

        // Ensure standard customers can only delete their own conversations mapping by explicit ID or email string
        const hasIdMatch = convo?.userId === (session.user as any).id;
        const hasEmailMatch = session.user?.email && convo?.userEmail === session.user.email;

        if (!convo || (!hasIdMatch && !hasEmailMatch)) {
            return NextResponse.json({ error: 'Unauthorized: Session mismatch' }, { status: 403 });
        }

        // Natively bypass cascading engine locks by deleting via direct SQL
        await prisma.$executeRaw`DELETE FROM "Message" WHERE "conversationId" = ${params.id}`;
        await prisma.$executeRaw`DELETE FROM "Conversation" WHERE "id" = ${params.id}`;

        return NextResponse.json({ success: true });
    } catch (e) {
        console.error("Deletion Pipeline Failed:", e);
        return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
    }
}
