import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import Pusher from 'pusher';
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const pusher = new Pusher({
    appId: process.env.PUSHER_APP_ID!,
    key: process.env.NEXT_PUBLIC_PUSHER_APP_KEY!,
    secret: process.env.PUSHER_SECRET!,
    cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
    useTLS: true
});

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user as any).role === 'customer') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { conversationId, content } = await req.json();

        // 1. Create message natively in Postgres indicating explicit human override
        const humanOverrideMsg = `[Human Agent] ${content}`;
        const msg = await prisma.message.create({
            data: {
                conversationId,
                role: 'assistant',
                content: humanOverrideMsg
            }
        });

        // 2. Transmit directly onto the customer's active WebSocket channel privately
        await pusher.trigger(`customer-${conversationId}`, 'agent-reply', {
            id: msg.id,
            role: msg.role,
            content: msg.content
        });

        // 3. Guarantee that the ticket converts logically to claimed
        await prisma.conversation.update({
            where: { id: conversationId },
            data: { status: 'claimed' }
        });

        return NextResponse.json({ success: true, message: msg });
    } catch {
        return NextResponse.json({ error: 'Failed to post reply' }, { status: 500 });
    }
}
