import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  typescript: {
    // react-markdown과 React 19 호환성 문제로 인해 타입 체크 오류 무시
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
}

export default nextConfig
