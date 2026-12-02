import type { NextConfig } from "next";

// Derived from STRAPI_API_URL so dev (http://localhost:1337) and
// production point next/image at whichever host actually serves media,
// without hardcoding either.
const strapiUrl = new URL(process.env.STRAPI_API_URL ?? "http://localhost:1337");

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: '/terms', destination: '/terms-of-service', permanent: true },
      { source: '/privacy', destination: '/privacy-policy', permanent: true },
      { source: '/blog', destination: '/blogs', permanent: true },
      { source: '/careers', destination: '/careers/search-jobs', permanent: false },
    ];
  },
  images: {
    qualities: [75, 90],
    formats: ['image/avif', 'image/webp'],
    // Local SVGs (ticks, footer marks, contact arrows) go through next/image.
    // Attachment + a sandboxed CSP keep a malicious SVG from executing script.
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '1337',
        pathname: '/uploads/**',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '1337',
        pathname: '/uploads/**',
      },
      {
        protocol: strapiUrl.protocol.replace(':', '') as 'http' | 'https',
        hostname: strapiUrl.hostname,
        ...(strapiUrl.port ? { port: strapiUrl.port } : {}),
        pathname: '/uploads/**',
      },
      {
        protocol: 'https',
        hostname: 'cms.saratogaascend.com',
        pathname: '/uploads/**',
      },
      ...(process.env.NODE_ENV === 'development'
        ? [
            {
              protocol: 'http' as const,
              hostname: 'localhost',
              port: '1337',
              pathname: '/uploads/**',
            },
          ]
        : []),
    ],
    // Strapi in local dev resolves to a private IP (localhost), which
    // Next's SSRF guard blocks by default. Production Strapi is a real
    // domain, so this stays off outside development.
    dangerouslyAllowLocalIP: process.env.NODE_ENV === 'development',
  },
};

export default nextConfig;
