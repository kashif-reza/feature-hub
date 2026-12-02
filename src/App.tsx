import {
  CheckSquare,
  Download,
  ExternalLink,
  FolderGit2,
  Github,
  Layers,
  Loader2,
  PackageCheck,
  Search,
  Square,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { buildGitHubRepoUrl, buildLiveSiteUrl, HUB_CONFIG } from "@/config";
import toolsData from "@/data/tools.json";
import { getToolIcon } from "@/lib/icons";
import { buildZipArchive, triggerBlobDownload } from "@/lib/zip";

interface ToolEntry {
  slug: string;
  name: string;
  desc: string;
  categorySlug: string;
  categoryLabel: string;
  subcategory: string;
  tag: string | null;
  iconName: string;
  keywords: string[];
  zipFilename: string;
  zipSizeBytes: number;
  fileCount: number;
}

const TOOLS: ToolEntry[] = toolsData;

const CATEGORIES = [
  { slug: "all", label: "All Tools" },
  { slug: "file-tools", label: "File Tools" },
  { slug: "data-tools", label: "Data Tools" },
  { slug: "business-tools", label: "Business Tools" },
  { slug: "developer-tools", label: "Developer Tools" },
  { slug: "student-tools", label: "Student Tools" },
] as const;

const USERNAME_STORAGE_KEY = "feature_hub_github_username_v1";

function formatKb(bytes: number): string {
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default function App() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [selectedSlugs, setSelectedSlugs] = useState<Set<string>>(() => new Set());
  const [githubUsername, setGithubUsername] = useState<string>(() => {
    if (typeof window === "undefined") return HUB_CONFIG.githubUsername;
    const paramUser = new URLSearchParams(window.location.search).get("user");
    if (paramUser && paramUser.trim()) return paramUser.trim();
    const saved = window.localStorage.getItem(USERNAME_STORAGE_KEY);
    return saved && saved.trim() ? saved.trim() : HUB_CONFIG.githubUsername;
  });
  const [downloadingSlug, setDownloadingSlug] = useState<string | null>(null);
  const [batchProgress, setBatchProgress] = useState<{ done: number; total: number } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(USERNAME_STORAGE_KEY, githubUsername);
    }
  }, [githubUsername]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: TOOLS.length };
    for (const tool of TOOLS) {
      counts[tool.categorySlug] = (counts[tool.categorySlug] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredTools = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      if (activeCategory !== "all" && tool.categorySlug !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.slug.toLowerCase().includes(q) ||
        tool.desc.toLowerCase().includes(q) ||
        tool.subcategory.toLowerCase().includes(q) ||
        tool.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [search, activeCategory]);

  const toggleSlug = (slug: string) => {
    setSelectedSlugs((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  const selectAllTools = () => {
    setSelectedSlugs(new Set(TOOLS.map((t) => t.slug)));
  };

  const selectFilteredTools = () => {
    setSelectedSlugs((prev) => {
      const next = new Set(prev);
      for (const tool of filteredTools) {
        next.add(tool.slug);
      }
      return next;
    });
  };

  const clearSelection = () => {
    setSelectedSlugs(new Set());
  };

  const downloadSingleTool = async (tool: ToolEntry) => {
    setErrorMsg(null);
    setDownloadingSlug(tool.slug);
    try {
      const res = await fetch(`./downloads/${tool.zipFilename}`);
      if (!res.ok) throw new Error(`Failed to fetch ${tool.zipFilename}`);
      const blob = await res.blob();
      triggerBlobDownload(blob, tool.zipFilename);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Download failed.");
    } finally {
      setDownloadingSlug(null);
    }
  };

  const downloadSelectedTools = async () => {
    if (selectedSlugs.size === 0) return;
    setErrorMsg(null);

    const chosen = TOOLS.filter((t) => selectedSlugs.has(t.slug));
    if (chosen.length === 1 && chosen[0]) {
      await downloadSingleTool(chosen[0]);
      return;
    }

    setBatchProgress({ done: 0, total: chosen.length });
    try {
      const entries: { filename: string; bytes: Uint8Array }[] = [];
      let completed = 0;

      // Fetch in small concurrent batches so all 82 download smoothly
      const CONCURRENCY = 8;
      for (let i = 0; i < chosen.length; i += CONCURRENCY) {
        const chunk = chosen.slice(i, i + CONCURRENCY);
        const results = await Promise.all(
          chunk.map(async (tool) => {
            const res = await fetch(`./downloads/${tool.zipFilename}`);
            if (!res.ok) throw new Error(`Failed to fetch ${tool.zipFilename}`);
            const buf = await res.arrayBuffer();
            completed++;
            setBatchProgress({ done: completed, total: chosen.length });
            return {
              filename: tool.zipFilename,
              bytes: new Uint8Array(buf),
            };
          }),
        );
        entries.push(...results);
      }

      const bundleBytes = buildZipArchive(entries);
      const bundleName =
        chosen.length === TOOLS.length
          ? `all-${TOOLS.length}-standalone-tools.zip`
          : `selected-${chosen.length}-standalone-tools.zip`;

      triggerBlobDownload(
        new Blob([new Uint8Array(bundleBytes)], { type: "application/zip" }),
        bundleName,
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Batch download failed.");
    } finally {
      setBatchProgress(null);
    }
  };

  const allSelected = selectedSlugs.size === TOOLS.length && TOOLS.length > 0;
  const isUnconfiguredUser =
    !githubUsername.trim() || githubUsername.trim() === "YOUR_GITHUB_USERNAME";

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-primary px-3.5 py-1 text-xs font-semibold text-primary-foreground">
                <Layers className="h-3.5 w-3.5" />
                {TOOLS.length} Standalone Tools
              </div>
              <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                {HUB_CONFIG.siteTitle}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
                {HUB_CONFIG.siteSubtitle}
              </p>
            </div>

            {/* GitHub Username Config */}
            <div className="rounded-2xl border bg-muted/40 p-3.5 sm:min-w-[320px]">
              <label
                htmlFor="github-username-input"
                className="flex items-center gap-1.5 text-xs font-semibold text-foreground"
              >
                <Github className="h-3.5 w-3.5" />
                GitHub Username for Repository Links
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  id="github-username-input"
                  type="text"
                  value={githubUsername}
                  onChange={(e) => setGithubUsername(e.target.value)}
                  placeholder="your-github-username"
                  className="w-full rounded-xl border bg-card px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-foreground/20"
                />
              </div>
              {isUnconfiguredUser && (
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  Enter your GitHub handle above (or run <code>push-all-to-github.ps1</code>) to
                  update all {TOOLS.length} repository links.
                </p>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Sticky Toolbar */}
      <div className="sticky top-0 z-20 border-b bg-card/95 backdrop-blur">
        <div className="mx-auto max-w-7xl space-y-3 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* Search */}
            <div className="relative flex-1 md:max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search all ${TOOLS.length} tools by name, slug, or keyword...`}
                className="w-full rounded-full border bg-background py-2 pl-10 pr-9 text-sm outline-none focus:ring-2 focus:ring-foreground/20"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Bulk Selection & Download Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={allSelected ? clearSelection : selectAllTools}
                className="inline-flex items-center gap-1.5 rounded-full border bg-background px-3.5 py-2 text-xs font-semibold transition hover:bg-muted"
              >
                {allSelected ? (
                  <>
                    <CheckSquare className="h-3.5 w-3.5" />
                    Deselect All ({TOOLS.length})
                  </>
                ) : (
                  <>
                    <Square className="h-3.5 w-3.5" />
                    Select All ({TOOLS.length})
                  </>
                )}
              </button>

              {filteredTools.length < TOOLS.length && filteredTools.length > 0 && (
                <button
                  type="button"
                  onClick={selectFilteredTools}
                  className="inline-flex items-center gap-1.5 rounded-full border bg-background px-3.5 py-2 text-xs font-semibold transition hover:bg-muted"
                >
                  Select Filtered ({filteredTools.length})
                </button>
              )}

              {selectedSlugs.size > 0 && (
                <button
                  type="button"
                  onClick={clearSelection}
                  className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  Clear ({selectedSlugs.size})
                </button>
              )}

              <button
                type="button"
                disabled={selectedSlugs.size === 0 || batchProgress !== null}
                onClick={downloadSelectedTools}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {batchProgress ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Bundling {batchProgress.done}/{batchProgress.total}...
                  </>
                ) : (
                  <>
                    <PackageCheck className="h-3.5 w-3.5" />
                    Download Selected ({selectedSlugs.size})
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat.slug;
              const count = categoryCounts[cat.slug] ?? 0;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setActiveCategory(cat.slug)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-foreground text-background"
                      : "bg-muted text-foreground hover:bg-muted/80"
                  }`}
                >
                  {cat.label} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {errorMsg && (
          <div className="mb-6 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
            {errorMsg}
          </div>
        )}

        <div className="mb-4 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Showing <strong>{filteredTools.length}</strong> of {TOOLS.length} features
          </span>
          <span>Each feature has its own standalone repository &amp; downloadable ZIP</span>
        </div>

        {filteredTools.length === 0 ? (
          <div className="rounded-3xl border bg-card p-12 text-center">
            <p className="text-base font-semibold">No tools match &ldquo;{search}&rdquo;</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different keyword or switch back to All Tools.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setActiveCategory("all");
              }}
              className="mt-4 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTools.map((tool) => {
              const Icon = getToolIcon(tool.iconName);
              const isSelected = selectedSlugs.has(tool.slug);
              const repoUrl = buildGitHubRepoUrl(githubUsername, tool.categorySlug);
              const liveUrl = buildLiveSiteUrl(githubUsername, tool.categorySlug);

              return (
                <article
                  key={tool.slug}
                  className={`flex flex-col justify-between rounded-2xl border bg-card p-5 transition ${
                    isSelected ? "ring-2 ring-foreground" : "hover:shadow-md"
                  }`}
                >
                  <div>
                    {/* Top row: Icon + Category + Checkbox */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
                          <Icon className="h-5 w-5" />
                        </span>
                        <div>
                          <span className="inline-block rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold">
                            {tool.categoryLabel}
                          </span>
                          <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                            /{tool.slug}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleSlug(tool.slug)}
                        aria-label={isSelected ? `Deselect ${tool.name}` : `Select ${tool.name}`}
                        className="rounded-lg p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                      >
                        {isSelected ? (
                          <CheckSquare className="h-5 w-5 text-foreground" />
                        ) : (
                          <Square className="h-5 w-5" />
                        )}
                      </button>
                    </div>

                    {/* Title & Description */}
                    <h2 className="mt-3.5 text-base font-bold leading-snug">{tool.name}</h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {tool.desc}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t pt-3.5">
                    <button
                      type="button"
                      disabled={downloadingSlug === tool.slug}
                      onClick={() => downloadSingleTool(tool)}
                      title={`Download ${tool.zipFilename}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground transition hover:brightness-95 disabled:opacity-50"
                    >
                      {downloadingSlug === tool.slug ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Download className="h-3.5 w-3.5" />
                      )}
                      {tool.slug}.zip ({formatKb(tool.zipSizeBytes)})
                    </button>

                    <a
                      href={repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`GitHub repository: ${tool.slug}`}
                      className="inline-flex items-center gap-1 rounded-xl border bg-background px-3 py-2 text-xs font-semibold transition hover:bg-muted"
                    >
                      <FolderGit2 className="h-3.5 w-3.5" />
                      Repo
                    </a>

                    <a
                      href={liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`Open standalone site: ${tool.name}`}
                      className="inline-flex items-center gap-1 rounded-xl border bg-background px-3 py-2 text-xs font-semibold transition hover:bg-muted"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Site
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <footer className="border-t bg-card py-6 text-center text-xs text-muted-foreground">
        <p>
          {HUB_CONFIG.siteTitle} — {TOOLS.length} independent browser-only utilities. Select any
          tools or Select All to download ready-to-run standalone repositories by name.
        </p>
      </footer>
    </div>
  );
}
