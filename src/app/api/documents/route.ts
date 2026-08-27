import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { GoogleGenAI } from '@google/genai';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import * as mammoth from "mammoth";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

// 1. Text chunker utility
function chunkText(text: string, maxTokens: number = 500) {
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    const chunks = [];
    let currentChunk = "";

    for (const sentence of sentences) {
        if ((currentChunk + sentence).length > maxTokens * 4) {
            if (currentChunk) chunks.push(currentChunk.trim());
            currentChunk = sentence;
        } else {
            currentChunk += " " + sentence;
        }
    }
    if (currentChunk) chunks.push(currentChunk.trim());
    return chunks;
}

export async function POST(req: Request) {
    try {
        const formData = await req.formData();
        const file = formData.get('file') as File;
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        const department = formData.get('department') as string;

        if (!file || !department) {
            return NextResponse.json({ error: 'Missing file or department' }, { status: 400 });
        }

        const buffer = Buffer.from(await file.arrayBuffer());

        // 2. Create the document record as "processing"
        const doc = await prisma.document.create({
            data: {
                name: file.name,
                department,
                status: 'processing'
            }
        });

        // 3. Extract text 
        let rawText = "";
        if (file.name.endsWith('.pdf')) {
            const prompt = "Extract and return only the raw text exactly as it appears in this document. Do not use structural markdown, do not summarize, and do not add any conversational preamble. Just return the text.";
            const res = await ai.models.generateContent({
                model: "gemini-1.5-flash",
                contents: [
                    {
                        role: "user",
                        parts: [
                            {
                                inlineData: {
                                    data: buffer.toString('base64'),
                                    mimeType: 'application/pdf'
                                }
                            },
                            { text: prompt }
                        ]
                    }
                ]
            });
            rawText = res.text || "";
        } else if (file.name.endsWith('.docx')) {
            const result = await mammoth.extractRawText({ buffer });
            rawText = result.value;
        } else {
            // Fallback for TXT 
            rawText = buffer.toString('utf-8');
        }

        const chunks = chunkText(rawText);

        // 4. Generate embeddings and store sequentially (for reliability)
        for (const chunk of chunks) {
            if (!chunk.trim()) continue;

            // Get Gemini embedding
            const embeddingResponse = await ai.models.embedContent({
                model: 'gemini-embedding-2',
                contents: chunk,
                config: {
                    outputDimensionality: 768
                }
            });
            const values = embeddingResponse.embeddings?.[0]?.values;

            if (values) {
                // Formatting array for pgvector literal: '[1.1, 2.2, ...]'
                const pgVectorParams = `[${values.join(',')}]`;

                const chunkId = require('crypto').randomUUID();

                await prisma.$executeRaw`
                    INSERT INTO "DocumentChunk" ("id", "documentId", "content", "department", "embedding") 
                    VALUES (${chunkId}, ${doc.id}, ${chunk}, ${department}, ${pgVectorParams}::vector)
                `;
            }
        }

        await prisma.document.update({
            where: { id: doc.id },
            data: { status: 'indexed' }
        });

        return NextResponse.json({ success: true, documentId: doc.id });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : String(error) }, { status: 500 });
    }
}
