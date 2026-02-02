/**
 * Next.js Configuration
 */

import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Transpile workspace packages
  transpilePackages: ['@membrane/api', '@membrane/db', '@membrane/ui', '@membrane/uap'],

  // Turbopack configuration for monorepo
  turbopack: {
    root: 'c:/Users/tmayo/.gemini/antigravity/playground/axial-zodiac',
  },

  // Strict mode for React 19
  reactStrictMode: true,
};

export default nextConfig;
