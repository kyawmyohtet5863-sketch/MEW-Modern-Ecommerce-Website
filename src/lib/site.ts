const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/** The public address of the site, used in link previews and the sitemap. */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? (host ? `https://${host}` : "http://localhost:3000");
