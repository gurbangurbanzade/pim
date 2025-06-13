import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

import 'dotenv/config';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        hostname: 'i.ibb.co'
      }
    ]
  }
};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);
