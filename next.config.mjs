/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // Ignora erros de ESLint durante o build
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Ignora erros de TypeScript durante o build (se houver)
    ignoreBuildErrors: true,
  },
  // Configurações para builds mais robustos
  experimental: {
    // Tree-shake de barrels grandes (dev + build mais leves)
    optimizePackageImports: [
      '@mantine/core',
      '@mantine/hooks',
      '@mantine/dates',
      '@mantine/notifications',
      '@mantine/dropzone',
      '@mantine/tiptap',
      '@tabler/icons-react',
    ],
  },
  // Configuração para produção
  output: 'standalone',
};

export default nextConfig;
