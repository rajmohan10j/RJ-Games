/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  productionBrowserSourceMaps: false,
  swcMinify: false,
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  experimental: {
    optimizePackageImports: ['chess.js', 'chessboardjsx', '@supabase/supabase-js', 'socket.io-client'],
  },
  webpack: (config, { isServer, dev }) => {
    config.parallelism = 1;
    config.cache = false;
    config.optimization = {
      minimize: false,
      splitChunks: false,
      concatenateModules: false,
    };
    return config;
  },
  productionBrowserSourceMaps: false,
  swcMinify: false,
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  onDemandEntries: {
    maxInactiveAge: 5000,
    pagesBufferLength: 1,
  },
  output: 'standalone',
  compress: false,
  poweredByHeader: false,
  generateEtags: false,
}

export default nextConfig