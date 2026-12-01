import { existsSync } from 'node:fs'
import path from 'node:path'

import type { NextConfig } from 'next'

const repoRoot = path.resolve(import.meta.dirname, '../..')

// Em desenvolvimento local as variáveis vivem em um único `.env` na raiz do
// monorepo. Em produção o arquivo não existe e o ambiente vem da plataforma.
// `loadEnvFile` nunca sobrescreve variáveis já definidas no processo.
const rootEnvFile = path.join(repoRoot, '.env')
if (existsSync(rootEnvFile)) {
  process.loadEnvFile(rootEnvFile)
}

const isDevelopment = process.env.NODE_ENV === 'development'

// CSP estática (sem nonce) para preservar a renderização estática das páginas.
// `'unsafe-inline'` é uma concessão conhecida: ver docs/architecture/SECURITY.md.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ')

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  // HSTS só faz sentido sobre HTTPS; em desenvolvimento o transporte é HTTP local.
  ...(isDevelopment
    ? []
    : [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }]),
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  typedRoutes: true,
  transpilePackages: ['@vendaguard/config'],
  outputFileTracingRoot: repoRoot,
  turbopack: { root: repoRoot },
  headers() {
    return Promise.resolve([{ source: '/:path*', headers: securityHeaders }])
  },
}

export default nextConfig
