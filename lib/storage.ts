import fs from 'fs';
import path from 'path';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

const bucket = process.env.S3_BUCKET;
const region = process.env.S3_REGION;
const accessKeyId = process.env.S3_ACCESS_KEY_ID;
const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;

let s3Client: S3Client | null = null;
if (bucket && region && accessKeyId && secretAccessKey) {
  s3Client = new S3Client({ region, credentials: { accessKeyId, secretAccessKey } });
}

export async function uploadSignatureBuffer(id: string, buffer: Buffer) {
  const filename = `${id}.png`;
  if (s3Client && bucket) {
    const key = `signatures/${filename}`;
    const cmd = new PutObjectCommand({ Bucket: bucket, Key: key, Body: buffer, ContentType: 'image/png' });
    await s3Client.send(cmd);
    return `https://${bucket}.s3.${region}.amazonaws.com/${key}`;
  }

  // fallback to local filesystem
  const outDir = path.resolve(process.cwd(), 'signatures');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, filename);
  fs.writeFileSync(outPath, buffer);
  return `/signatures/${filename}`;
}
