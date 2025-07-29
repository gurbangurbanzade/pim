import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

import 'dotenv/config';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        hostname: 'i.ibb.co'
      },
      {
        hostname: 'machinarium.fra1.cdn.digitaloceanspaces.com'
      },
      {
        hostname: 'machinarium.fra1.digitaloceanspaces.com'
      }
    ]
  }
};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);
