export const siteName = "Denys Sergushkin";

export const siteDescription =
  "Live prototypes by Denys Sergushkin. Filter agentic UI, 3D, ERP and B2B, and small tools, then open the demo or the repo.";

export const productionUrl = "https://projects.sergushkin.dev";

// Absolute origin for metadata and JSON-LD. NEXT_PUBLIC_SITE_URL wins when
// set. Production builds use the public domain. Local `next dev` stays on
// localhost.
export function getSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  if (process.env.NODE_ENV !== "production") return "http://localhost:3000";
  return productionUrl;
}
