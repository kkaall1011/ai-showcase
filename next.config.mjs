/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["better-sqlite3", "playwright", "playwright-core"],
  },
};

export default nextConfig;
