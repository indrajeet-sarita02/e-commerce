/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost' },
      { protocol: 'https', hostname: 'fast-commerce-nine.vercel.app' },
      { protocol: 'https', hostname: '**' },
    ],
  },
}

module.exports = nextConfig
