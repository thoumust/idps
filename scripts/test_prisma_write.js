const { PrismaClient } = require('@prisma/client');
(async ()=>{
  const p = new PrismaClient();
  try {
    const s = await p.signature.create({ data: { idNumber: 'TEST_CREATE', path: '/signatures/TEST_CREATE.png' } });
    console.log('created:', s);
  } catch (e) {
    console.error('ERR', e.message);
    process.exit(1);
  } finally {
    await p.$disconnect();
  }
})();
