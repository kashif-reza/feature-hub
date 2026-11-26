export const HUB_CONFIG = {
  siteTitle: "Browser Tools Hub",
  siteSubtitle:
    "82 standalone privacy-first web utilities — each living in its own dedicated repository, ready to use or download by name.",
  githubUsername: "YOUR_GITHUB_USERNAME",
};

export function buildGitHubRepoUrl(username: string, slug: string): string {
  const cleanUser = username.trim() || HUB_CONFIG.githubUsername;
  return `https://github.com/${encodeURIComponent(cleanUser)}/${encodeURIComponent(slug)}`;
}

export function buildLiveSiteUrl(username: string, slug: string): string {
  const cleanUser = username.trim() || HUB_CONFIG.githubUsername;
  return `https://${encodeURIComponent(cleanUser)}.github.io/${encodeURIComponent(slug)}/`;
}
