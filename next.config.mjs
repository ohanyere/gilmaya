import { existsSync } from 'node:fs';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Use the TypeScript API so builds do not depend on a detached tsc subprocess.
  experimental: { useTypeScriptCli: false },
  outputFileTracingExcludes: { '/*': ['./.audit/**', './public/images/review/**'] },
};

export default function configure() {
  if (existsSync(new URL('./public/images/review', import.meta.url))) {
    throw new Error('Move public/images/review to .audit/review-images before starting or building Next.js.');
  }

  return {
    ...nextConfig,
    env: {
      NEXT_PUBLIC_LOCAL_PHOTO_REVIEW: !process.env.VERCEL && process.env.GILMAYA_LOCAL_PHOTO_REVIEW === '1' ? '1' : '0',
    },
  };
}
