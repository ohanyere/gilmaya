/** @type {import('next').NextConfig} */
const nextConfig = {
  // Use the TypeScript API so builds do not depend on a detached tsc subprocess.
  experimental: { useTypeScriptCli: false },
};

export default function configure(phase) {
  if (phase === 'phase-production-build' && (process.env.GILMAYA_LOCAL_PHOTO_REVIEW !== '1' || process.env.VERCEL)) {
    throw new Error('This photography review is local only. For a local production build set GILMAYA_LOCAL_PHOTO_REVIEW=1.');
  }

  return nextConfig;
}
