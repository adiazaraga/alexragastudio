/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'media.alexragastudio.com',
        pathname: '/portfolio/**',
      },
    ],
  },
}

export default nextConfig
