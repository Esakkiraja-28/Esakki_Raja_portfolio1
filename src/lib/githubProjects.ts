export type Project = {
  title: string;
  tech: string;
  thumbnail: string;
  website?: string;
  caseStudy?: string;
  repoName: string;
  repositoryUrl?: string;
  description?: string;
};

const OWNER = "Esakkiraja-28";
const ownerKey = OWNER.toLowerCase();
const PAGE_SIZE = 100;
const MAX_PAGES = 10;
const CACHE_MS = 60_000;
const TIMEOUT_MS = 8_000;
const BACKOFF_STORAGE_KEY = "portfolio.github-backoff.v1";

function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === "object"
    ? value as Record<string, unknown> : undefined;
}

function text(value: unknown, max: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const clean = value.trim().replace(/\s+/g, " ");
  return clean ? clean.slice(0, max) : undefined;
}

function isRepoName(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_.-]{1,100}$/.test(value)
    && value !== "." && value !== "..";
}

function safeHomepage(value: unknown): string | undefined {
  if (typeof value !== "string" || !/^https:\/\//i.test(value.trim()) || value.length > 2048) return undefined;
  try {
    const url = new URL(value.trim());
    const host = url.hostname.toLowerCase().replace(/\.$/, "");
    if (url.protocol !== "https:" || url.username || url.password
      || !host.includes(".") || /^(?:[0-9.]+)$/.test(host)
      || /\.(?:localhost|local|internal)$/i.test(host)) return undefined;
    return url.href;
  } catch {
    return undefined;
  }
}

// GitHub names are case-insensitive; ignore separator differences when matching the curated cards.
function canonicalName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function publicProject(value: unknown): Project | undefined {
  const repo = record(value);
  const login = record(repo?.owner)?.login;
  if (!repo || !isRepoName(repo.name) || repo.private !== false || repo.fork !== false
    || (repo.visibility !== undefined && repo.visibility !== "public")
    || (typeof login !== "string" || login.toLowerCase() !== ownerKey)
    || typeof repo.size !== "number" || !Number.isFinite(repo.size) || repo.size <= 0
    || !Array.isArray(repo.topics) || !repo.topics.includes("portfolio")) return undefined;

  // Build the trusted link ourselves, and reject malformed/mismatched API URLs.
  const repositoryUrl = `https://github.com/${OWNER}/${repo.name}`;
  if (typeof repo.html_url !== "string"
    || repo.html_url.replace(/\/$/, "").toLowerCase() !== repositoryUrl.toLowerCase()) return undefined;

  const website = safeHomepage(repo.homepage);
  const title = repo.name.replace(/[-_]+/g, " ").trim() || repo.name;
  return {
    title,
    repoName: repo.name,
    tech: text(repo.language, 60) ?? "GitHub project",
    description: text(repo.description, 240) ?? "Explore this project and its source code on GitHub.",
    thumbnail: "/assets/project-repository.svg",
    repositoryUrl,
    website: website && website.replace(/\/$/, "").toLowerCase() !== repositoryUrl.toLowerCase()
      ? website : undefined,
  };
}

export function mergeProjects(curated: readonly Project[], discovered: readonly Project[]): Project[] {
  const curatedNames = new Set(curated.map((item) => canonicalName(item.repoName)));
  const seen = new Set<string>();
  const additional = discovered.filter((item) => {
    const key = item.repoName.toLowerCase();
    if (curatedNames.has(canonicalName(item.repoName)) || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return [...curated, ...additional];
}

type BackoffStore = Pick<Storage, "getItem" | "setItem">;
type LoaderOptions = {
  now?: () => number;
  timeoutMs?: number;
  storage?: BackoffStore;
};

function rateLimitDelay(response: Response, now: number) {
  const raw = response.headers.get("retry-after");
  const retry = raw && /^\d+$/.test(raw) ? Number(raw) * 1000
    : raw ? Date.parse(raw) - now : 0;
  const reset = response.headers.get("x-ratelimit-remaining") === "0"
    ? Number(response.headers.get("x-ratelimit-reset")) * 1000 - now : 0;
  return Math.max(60_000, Number.isFinite(retry) ? retry : 0, Number.isFinite(reset) ? reset : 0);
}

// A short successful in-memory cache and GitHub's HTTP caching avoid repeated requests.
// Failed/expired data is never shown. Only the cooldown timestamp is saved to sessionStorage.
export function createRepositoryLoader(fetcher: typeof fetch, options: LoaderOptions = {}) {
  const now = options.now ?? Date.now;
  let cached: { projects: Project[]; expires: number } | undefined;
  let pending: Promise<Project[]> | undefined;
  let blockedUntil = 0;

  function backoff(until: number) {
    blockedUntil = Math.max(blockedUntil, until);
    try { options.storage?.setItem(BACKOFF_STORAGE_KEY, String(blockedUntil)); } catch { /* browser storage optional */ }
  }

  function isCoolingDown() {
    try {
      const value = Number(options.storage?.getItem(BACKOFF_STORAGE_KEY));
      if (Number.isFinite(value)) blockedUntil = Math.max(blockedUntil, value);
    } catch { /* browser storage optional */ }
    return now() < blockedUntil;
  }

  async function request(signal: AbortSignal): Promise<Project[]> {
    const projects: Project[] = [];
    for (let page = 1; page <= MAX_PAGES; page++) {
      if (signal.aborted) throw new Error("GitHub request timed out");
      const url = `https://api.github.com/users/${OWNER}/repos?type=owner&per_page=${PAGE_SIZE}&sort=updated&direction=desc&page=${page}`;
      const response = await fetcher(url, {
        signal,
        credentials: "omit",
        cache: "default",
        headers: { Accept: "application/vnd.github+json" },
      });
      if (signal.aborted) throw new Error("GitHub request timed out");
      if (!response.ok) {
        if (response.status === 403 || response.status === 429) backoff(now() + rateLimitDelay(response, now()));
        throw new Error("GitHub repositories unavailable");
      }

      const data: unknown = await response.json();
      if (!Array.isArray(data) || data.length > PAGE_SIZE) throw new Error("Unexpected response");
      for (const repo of data) {
        const project = publicProject(repo);
        if (project) projects.push(project);
      }
      const hasNext = /rel="next"/.test(response.headers.get("link") ?? "");
      if (!hasNext && data.length < PAGE_SIZE) return projects;
      if (data.length === 0) return projects;
    }
    // Do not silently display a partial list when an unexpectedly large account exceeds the budget.
    throw new Error("Repository pagination limit reached");
  }

  return function load(): Promise<Project[]> {
    if (cached && now() < cached.expires) return Promise.resolve(cached.projects);
    if (pending) return pending;
    cached = undefined;
    if (isCoolingDown()) return Promise.resolve([]);

    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        controller.abort();
        reject(new Error("GitHub request timed out"));
      }, options.timeoutMs ?? TIMEOUT_MS);
    });
    pending = Promise.race([request(controller.signal), timeout])
      .then((projects) => {
        cached = { projects, expires: now() + CACHE_MS };
        return projects;
      })
      .catch(() => {
        blockedUntil = Math.max(blockedUntil, now() + 30_000);
        return [];
      })
      .finally(() => {
        clearTimeout(timer);
        pending = undefined;
      });
    return pending;
  };
}

function optionalSessionStorage(): BackoffStore | undefined {
  try { return typeof window === "undefined" ? undefined : window.sessionStorage; }
  catch { return undefined; }
}

const loadRepositoryProjects = createRepositoryLoader((input, init) => fetch(input, init), {
  storage: optionalSessionStorage(),
});
export { loadRepositoryProjects };
