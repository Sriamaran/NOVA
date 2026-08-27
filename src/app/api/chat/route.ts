import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { GoogleGenAI } from '@google/genai';
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dns from 'node:dns';

// Fix for Node 17+ Undici fetch UND_ERR_CONNECT_TIMEOUT on Windows pointing to IPv6 
dns.setDefaultResultOrder('ipv4first');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { messages, department, conversationId } = await req.json();
        const lastMessage = messages[messages.length - 1].content;

        let convoId = conversationId;
        if (convoId) {
            const existingConvo = await prisma.conversation.findUnique({ where: { id: convoId } });
            if (!existingConvo || existingConvo.userId !== (session.user as any).id) {
                return NextResponse.json({ error: 'Unauthorized to modify this conversation.' }, { status: 403 });
            }
        } else {
            const convo = await prisma.conversation.create({
                data: {
                    userId: (session.user as any).id || "anon",
                    userName: session.user.name || null,
                    userEmail: session.user.email || null,
                    userImage: session.user.image || null,
                    department,
                    status: 'active'
                }
            });
            convoId = convo.id;
        }

        await prisma.message.create({
            data: { conversationId: convoId, role: 'user', content: lastMessage }
        });

        // 1. Embed query
        const embedRes = await ai.models.embedContent({
            model: 'gemini-embedding-2',
            contents: lastMessage,
            config: {
                outputDimensionality: 768
            }
        });
        const queryVector = embedRes.embeddings?.[0]?.values;
        if (!queryVector) throw new Error("Failed to embed query");

        const pgVectorParams = `[${queryVector.join(',')}]`;

        // 2. Query pgvector explicitly by scoped department using Cosine Distance
        const matches = await prisma.$queryRaw<
            Array<{ id: string; content: string; distance: number }>
        >`
            SELECT id, content, embedding <=> ${pgVectorParams}::vector AS distance
            FROM "DocumentChunk"
            WHERE department = ${department}
            ORDER BY distance ASC
            LIMIT 5;
        `;

        // 3. Fallback check ONLY if the department has literally zero documents indexed
        if (matches.length === 0) {
            const fallbackResponse = "I'm sorry, I don't have that information in my knowledge base. Would you like to escalate this request to a human agent?";
            const aiMsg = await prisma.message.create({
                data: { conversationId: convoId, role: 'assistant', content: fallbackResponse }
            });
            return new Response(JSON.stringify({
                content: fallbackResponse,
                conversationId: convoId,
                messageId: aiMsg.id
            }));
        }

        const contextText = matches.map(c => c.content).join("\n\n");

        // 4. Stream response from Gemini
        const systemPrompt = `You are a helpful customer support agent for the ${department} department.
Use the following context from your knowledge base to accurately answer the user's question. 
If the information is not present in the context, do not guess. Say you don't know and offer to escalate.

Context:
${contextText}
`;

        const generateRes = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [
                { role: 'user', parts: [{ text: systemPrompt + "\n\nUser: " + lastMessage }] }
            ],
        });

        const aiMsg = await prisma.message.create({
            data: { conversationId: convoId, role: 'assistant', content: generateRes.text || "Error processing request" }
        });

        return new Response(JSON.stringify({
            content: generateRes.text,
            conversationId: convoId,
            messageId: aiMsg.id
        }));

    } catch (e: any) {
        console.error("=== CHAT API FATAL ERROR ===", e);
        return NextResponse.json({ error: 'RAG Pipeline Failed: ' + (e?.message || String(e)) }, { status: 500 });
    }
}
