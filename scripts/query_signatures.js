const { PrismaClient } = require('@prisma/client');
(async () => {
  const prisma = new PrismaClient();
  try {
    const rows = await prisma.signature.findMany({ orderBy: { createdAt: 'desc' } });
    console.log(JSON.stringify(rows, null, 2));
  } catch (e) {
    console.error('DB ERROR:', e.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
})();
