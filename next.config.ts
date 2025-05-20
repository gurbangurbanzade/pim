import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

import 'dotenv/config';

const nextConfig: NextConfig = {};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);
