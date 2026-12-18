import { MetadataRoute } from 'next';
import { getPublicAppUrl } from '@/lib/appUrl';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getPublicAppUrl();
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/*',
        '/admin/*',
        '/carrosseis',
        '/.well-known/*',
        '/wp-admin',
        '/wp-login.php',
        '/xmlrpc.php',
        '/*.sql',
        '/*.bak',
        '/*.zip',
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
