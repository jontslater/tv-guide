/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
  // Optimize for production deployment
  swcMinify: true,
  // Allow images from common domains (add your specific domains if needed)
  images: {
    domains: [],
  },
}

module.exports = nextConfig
