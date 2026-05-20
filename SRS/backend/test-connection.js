const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function test() {
  try {
    await prisma.$connect();
    console.log('Prisma connected successfully via TCP!');
    const result = await prisma.$queryRaw`SELECT 1 as test`;
    console.log('Query result:', result);
    await prisma.$disconnect();
    process.exit(0);
  } catch (e) {
    console.log('Prisma connection failed:', e.message);
    process.exit(1);
  }
}

test();
