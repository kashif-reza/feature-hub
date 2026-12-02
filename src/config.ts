export const HUB_CONFIG = {
  siteTitle: "Browser Tools Hub",
  siteSubtitle:
    "82 standalone privacy-first web utilities — grouped into five category apps, ready to use or download by name.",
  githubUsername: "kashif-reza",
};

const LIVE_SITE_URLS: Record<string, string> = {
  "file-tools": "https://file-tools-fawn.vercel.app",
  "data-tools": "https://data-tools-three.vercel.app",
  "developer-tools": "https://developer-tools-lake.vercel.app",
  "student-tools": "https://student-tools-plum.vercel.app",
  "business-tools": "https://business-tools-sandy.vercel.app",
};

export function buildGitHubRepoUrl(username: string, categorySlug: string): string {
  const cleanUser = username.trim() || HUB_CONFIG.githubUsername;
  return `https://github.com/${encodeURIComponent(cleanUser)}/${encodeURIComponent(categorySlug)}`;
}

export function buildLiveSiteUrl(username: string, categorySlug: string): string {
  const liveUrl = LIVE_SITE_URLS[categorySlug];
  if (liveUrl) return liveUrl;
  const cleanUser = username.trim() || HUB_CONFIG.githubUsername;
  return `https://${encodeURIComponent(cleanUser)}.github.io/${encodeURIComponent(categorySlug)}/`;
}
