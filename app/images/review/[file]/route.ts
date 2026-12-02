import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { localPhotoReview } from '@/lib/imagery';

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!localPhotoReview || process.env.VERCEL || process.env.GILMAYA_LOCAL_PHOTO_REVIEW !== '1' ||
      !/^(hero|room-0[1-6]|restaurant|conference|banquet|reception|bathroom|lounge)\.webp$/.test(file)) {
    return new Response(null, { status: 404 });
  }

  try {
    const photo = await readFile(join(process.cwd(), '.audit', 'review-images', file));
    return new Response(new Uint8Array(photo), {
      headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'private, no-store' },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return new Response(null, { status: 404 });
    throw error;
  }
}
