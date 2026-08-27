import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user as any).role === 'customer') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const escalated = await prisma.conversation.findMany({
            where: { status: 'escalated' },
            orderBy: { updatedAt: 'desc' },
            include: { messages: true }
        });
        return NextResponse.json(escalated);
    } catch {
        return NextResponse.json({ error: 'Failed to fetch queue' }, { status: 500 });
    }
}

export async function PATCH(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user as any).role === 'customer') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { id, action } = await req.json();

        if (action === 'claim') {
            const convo = await prisma.conversation.update({
                where: { id },
                data: { status: 'claimed' }
            });

            // MOCK EMAIL NOTIFICATION HOOK
            console.log(`\n======================================================`);
            console.log(`📧 MOCK EMAIL DISPATCHED`);
            console.log(`To: ${convo.userEmail || 'Customer'}`);
            console.log(`Subject: A Human Agent is Reviewing Your Ticket!`);
            console.log(`Body: Hello ${convo.userName || 'Customer'}! Support Agent ${(session.user as any).name} has just claimed your ticket (${id}). They are currently reviewing your Chat Transcript and will reach out to you shortly.`);
            console.log(`======================================================\n`);

            return NextResponse.json({ success: true });
        } else if (action === 'resolve') {
            await prisma.conversation.update({
                where: { id },
                data: { status: 'resolved' }
            });
            return NextResponse.json({ success: true });
        }

        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    } catch {
        return NextResponse.json({ error: 'Failed to update ticket' }, { status: 500 });
    }
}
