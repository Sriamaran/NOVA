import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function PATCH(req: Request, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    const session = await getServerSession(authOptions);
    if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { rating } = await req.json();

        // Ensure the message actually belongs to a conversation owned by this user
        const message = await prisma.message.findUnique({
            where: { id: params.id },
            include: { conversation: true }
        });

        if (!message) {
            return NextResponse.json({ error: "Message not found" }, { status: 404 });
        }

        const hasIdMatch = message.conversation.userId === (session.user as any).id;
        const hasEmailMatch = session.user?.email && message.conversation.userEmail === session.user.email;

        if (!hasIdMatch && !hasEmailMatch) {
            return NextResponse.json({ error: "Unauthorized to rate this message." }, { status: 403 });
        }

        // Update rating using Prisma Client
        await prisma.message.update({
            where: { id: params.id },
            data: { rating }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Rating assignment failed:", error);
        return NextResponse.json({ error: "Failed to update rating" }, { status: 500 });
    }
}
