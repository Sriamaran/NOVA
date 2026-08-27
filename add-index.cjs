const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
    try {
        await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "DocumentChunk_embedding_idx" ON "DocumentChunk" USING hnsw (embedding vector_cosine_ops);`);
        console.log("Vector HNSW Index created safely!");
    } catch (e) {
        console.error("DB Index creation error", e);
    } finally {
        await prisma.$disconnect();
    }
}
main();
