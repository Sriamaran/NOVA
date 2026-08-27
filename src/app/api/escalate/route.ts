import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Pusher from 'pusher';

const pusher = new Pusher({
    appId: process.env.PUSHER_APP_ID!,
    key: process.env.NEXT_PUBLIC_PUSHER_APP_KEY!,
    secret: process.env.PUSHER_SECRET!,
    cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
    useTLS: true
});

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { department, transcript, conversationId } = await req.json();

        if (!conversationId) {
            return NextResponse.json({ error: 'Conversation ID required' }, { status: 400 });
        }

        const existingConvo = await prisma.conversation.findUnique({ where: { id: conversationId } });
        if (!existingConvo || existingConvo.userId !== (session.user as any).id) {
            return NextResponse.json({ error: 'Unauthorized to escalate this conversation.' }, { status: 403 });
        }

        // 1. Mark in DB
        const conversation = await prisma.conversation.update({
            where: { id: conversationId },
            data: { status: 'escalated' },
            include: { messages: true }
        });

        // 2. Publish to Pusher
        await pusher.trigger('admin-channel', 'new-escalation', {
            id: conversation.id,
            userName: conversation.userName,
            userImage: conversation.userImage,
            department: conversation.department,
            timestamp: conversation.updatedAt,
            preview: transcript[transcript.length - 1]?.content || "No preview"
        });

        return NextResponse.json({ success: true, estimatedWait: "5-10 minutes" });

    } catch (e) {
        console.error("Escalation error", e);
        return NextResponse.json({ error: 'Failed to escalate' }, { status: 500 });
    }
}
