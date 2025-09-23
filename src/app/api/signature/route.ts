import { NextResponse } from 'next/server';
import prisma from '../../../../lib/prisma';
import { uploadSignatureBuffer } from '../../../../lib/storage';

export async function POST(req: Request) {
  const body = await req.json();
  const { id, dataUrl } = body as { id: string; dataUrl: string };
  // dataUrl like data:image/png;base64,AAA
  const matches = dataUrl.match(/^data:image\/(png|jpeg);base64,(.*)$/);
  if (!matches) return NextResponse.json({ ok: false, error: 'invalid data url' }, { status: 400 });
  const base64 = matches[2];
  const buffer = Buffer.from(base64, 'base64');
  // upload to S3 if configured, otherwise write local file
  let publicPath = '';
  try {
    publicPath = await uploadSignatureBuffer(id, buffer as Buffer);
  } catch (e) {
    console.error('Upload error:', e);
    return NextResponse.json({ ok: false, error: 'upload failed' }, { status: 500 });
  }

  try {
    await prisma.signature.create({ data: { idNumber: id, path: publicPath } });
  } catch (e) {
    console.error('Prisma error:', e);
  }

  return NextResponse.json({ ok: true, path: publicPath });
}
