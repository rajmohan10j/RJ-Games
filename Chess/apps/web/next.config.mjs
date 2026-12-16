/** @type {import('next').NextConfig} */
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  transpilePackages: ['chess.js', 'chessboardjsx', '@supabase/supabase-js', 'socket.io-client'],

  experimental: {
    optimizePackageImports: ['chess.js', 'chessboardjsx', '@supabase/supabase-js', 'socket.io-client'],
  },

  webpack(config) {
    // Add path aliases for webpack with absolute paths
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': __dirname,
      '@/hooks': join(__dirname, 'hooks'),
      '@/components': join(__dirname, 'components'),
      '@/lib': join(__dirname, 'lib'),
      '@/app': join(__dirname, 'app'),
      '@/hooks/*': join(__dirname, 'hooks/*'),
      '@/components/*': join(__dirname, 'components/*'),
      '@/lib/*': join(__dirname, 'lib/*'),
      '@/app/*': join(__dirname, 'app/*'),
    };

    return config;
  },

  swcMinify: true,
  productionBrowserSourceMaps: false,
};

export default nextConfig;