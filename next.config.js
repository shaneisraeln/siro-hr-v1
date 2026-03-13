/** @type {import('next').NextConfig} */
const nextConfig = {
  // Remove output standalone to fix static asset issues
  // output: 'standalone',
  
  // Fix font loading and static asset issues
  experimental: {
    optimizePackageImports: ['lucide-react']
  },
  
  // Ensure proper asset handling for development
  assetPrefix: '',
  
  // Fix static file serving
  trailingSlash: false,
  
  // Ensure proper webpack configuration
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
      };
    }
    return config;
  },
}

module.exports = nextConfig