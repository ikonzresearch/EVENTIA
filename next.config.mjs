/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true },
  experimental: {
    agentUpgrade: 'security',
    serverActions: { bodySizeLimit: '9mb' },
  },
}

export default nextConfig
