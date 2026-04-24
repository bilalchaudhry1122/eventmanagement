/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
    ],
  },
  // Allow larger bodies for file uploads (10 MB)
  experimental: {
    serverActions: { bodySizeLimit: '20mb' },
  },
};

module.exports = nextConfig;
