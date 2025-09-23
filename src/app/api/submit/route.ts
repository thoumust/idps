import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import prisma from '../../../../lib/prisma';

export async function POST(req: Request) {
  const body = await req.json();
  const outDir = path.resolve(process.cwd(), 'submissions');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);
  const id = body.idNumber || `submission_${Date.now()}`;
  fs.writeFileSync(path.join(outDir, `${id}.json`), JSON.stringify(body, null, 2));

  try {
    await prisma.submission.create({
      data: {
        idNumber: body.idNumber,
        data: body,
      },
    });
  } catch (e) {
    console.error('Prisma error:', e);
  }

  return NextResponse.json({ ok: true });
}
