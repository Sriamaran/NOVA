import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = 'force-dynamic';

export async function GET() {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user as any).role === 'customer') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const totalUsers = await prisma.user.count();
        const totalMessages = await prisma.message.count();
        const escalatedDiff = await prisma.conversation.count({ where: { status: 'escalated' } });
        const claimedDiff = await prisma.conversation.count({ where: { status: 'claimed' } });

        const helpful = await prisma.message.count({ where: { rating: 'helpful' } });
        const unhelpful = await prisma.message.count({ where: { rating: 'unhelpful' } });

        const deptStats = await prisma.conversation.groupBy({
            by: ['department'],
            _count: {
                id: true
            }
        });

        return NextResponse.json({
            users: totalUsers,
            messages: totalMessages,
            escalated: escalatedDiff,
            claimed: claimedDiff,
            helpful,
            unhelpful,
            departments: deptStats.map(d => ({ name: d.department, value: d._count.id }))
        });
    } catch (e) {
        console.error("Analytics Pipeline Failed:", e);
        return NextResponse.json({ error: 'Failed to fetch analytics', details: String(e) }, { status: 500 });
    }
}
