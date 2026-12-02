/** @type {import('next').NextConfig} */
const nextConfig = {
  // Use the TypeScript API so builds do not depend on a detached tsc subprocess.
  experimental: { useTypeScriptCli: false },
  outputFileTracingExcludes: { '/*': ['./.audit/**'] },
};

export default nextConfig;
