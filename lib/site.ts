export const siteName = "Denys Sergushkin";

export const siteDescription =
  "Live prototypes by Denys Sergushkin. Filter agentic UI, 3D, ERP and B2B, and small tools, then open the demo or the repo.";

// Absolute origin for metadata and JSON-LD. NEXT_PUBLIC_SITE_URL wins when
// set (use it for the production domain on Cloudflare Pages), then Vercel's
// host, then the Cloudflare Pages deployment URL, then localhost.
export function getSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const host =
    process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  if (host) return `https://${host}`;
  const pages = process.env.CF_PAGES_URL;
  if (pages) return pages.replace(/\/$/, "");
  return "http://localhost:3000";
}
