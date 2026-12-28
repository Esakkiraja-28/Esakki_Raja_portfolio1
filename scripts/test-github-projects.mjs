import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const compiled = ts.transpileModule(readFileSync(new URL("../src/lib/githubProjects.ts", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { createRepositoryLoader, mergeProjects } = await import("data:text/javascript;base64," + Buffer.from(compiled).toString("base64"));

const owner = "Esakkiraja-28";
const repo = (name, fields = {}) => ({
  name, private: false, fork: false, visibility: "public",
  owner: { login: owner }, size: 10, topics: ["portfolio"],
  html_url: `https://github.com/${owner}/${name}`,
  description: "A useful project", language: "JavaScript", homepage: "https://demo.example.org/",
  ...fields,
});
const response = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers });

test("Only owned, tagged, public, nonempty, nonfork repos become cards", async () => {
  const load = createRepositoryLoader(async () => response([
    repo("New-Project"), repo("untagged", { topics: [] }),
    repo("substring", { topics: ["my-portfolio"] }), repo("wrong-case", { topics: ["Portfolio"] }),
    repo("private", { private: true }), repo("internal", { visibility: "internal" }),
    repo("fork", { fork: true }), repo("empty", { size: 0 }),
    repo("other-owner", { owner: { login: "other" } }), repo("bad-owner", { owner: { login: [owner] } }),
    repo("unknown-private", { private: undefined }), repo("bad-name/escape"),
    repo("bad-link", { html_url: "https://evil.example.org" }),
    repo("bad-url", { html_url: "javascript:alert(1)" }),
  ]));
  const cards = await load();
  assert.equal(cards.length, 1);
  assert.deepEqual(cards[0], {
    title: "New Project", repoName: "New-Project", tech: "JavaScript",
    description: "A useful project", thumbnail: "/assets/project-repository.svg",
    website: "https://demo.example.org/", repositoryUrl: `https://github.com/${owner}/New-Project`,
  });
});

test("Curated projects and case-study links remain first; normalize curated aliases and dedupe identical extra repos", async () => {
  const curated = [{ title: "Existing project", repoName: "EventRegistrationSystem", caseStudy: "/projects/event", thumbnail: "old" }];
  const load = createRepositoryLoader(async () => response([
    repo("EventRegistrationSystem"), repo("event-registration-system"), repo("new"), repo("NEW"), repo("another"),
  ]));
  const merged = mergeProjects(curated, await load());
  assert.equal(merged[0], curated[0]);
  assert.deepEqual(merged.map((card) => card.repoName), ["EventRegistrationSystem", "new", "another"]);
  assert.deepEqual(mergeProjects(curated, []), curated);
});

test("Missing descriptions and languages are honest; only valid public HTTPS demo URLs are rendered", async () => {
  const malicious = ["javascript:alert(1)", "http://demo.example.org", "//example.org",
    "https:example.org", "https://user:pass@example.org", "https://localhost",
    "https://example.local.", "https://127.0.0.1", "https://[::1]"];
  const load = createRepositoryLoader(async () => response([
    repo("fallback", { description: null, language: null, homepage: null }),
    repo("text", { description: "<img src=x onerror=alert(1)>" }),
    ...malicious.map((homepage, index) => repo("bad-homepage-" + index, { homepage })),
  ]));
  const cards = await load();
  assert.equal(cards[0].tech, "GitHub project");
  assert.match(cards[0].description, /source code on GitHub/);
  assert.equal(cards[1].description, "<img src=x onerror=alert(1)>");
  assert.equal(cards[1].website, "https://demo.example.org/");
  assert.ok(cards.slice(2).every((card) => card.website === undefined));
});

test("Pagination uses only the fixed public GitHub endpoint; successful results and concurrent requests share a 60s cache", async () => {
  let clock = 0, calls = 0;
  const load = createRepositoryLoader(async (url, init) => {
    calls++;
    assert.match(url, /^https:\/\/api\.github\.com\/users\/Esakkiraja-28\/repos\?/);
    assert.equal(init.credentials, "omit");
    assert.equal(init.headers.Authorization, undefined);
    const page = new URL(url).searchParams.get("page");
    if (page === "1") return response([repo("first")], 200, { Link: '<https://evil.example.org>; rel="next"' });
    assert.equal(page, "2");
    return response([repo("second")]);
  }, { now: () => clock });
  const [first, same] = await Promise.all([load(), load()]);
  assert.deepEqual(first.map((card) => card.repoName), ["first", "second"]);
  assert.deepEqual(first, same);
  assert.equal(calls, 2);
  clock = 59_999; await load(); assert.equal(calls, 2);
  clock = 60_001; await load(); assert.equal(calls, 4);
});

test("No topic, HTTP failure, malformed response, network failure, or failed later page returns no extra cards", async () => {
  const cases = [
    async () => response([repo("not-tagged", { topics: [] })]),
    async () => response({}, 500),
    async () => response({ unexpected: true }),
    async () => { throw new Error("offline"); },
    async (url) => new URL(url).searchParams.get("page") === "1"
      ? response([repo("first")], 200, { Link: '<unused>; rel="next"' }) : response({}, 500),
  ];
  for (const fetcher of cases) assert.deepEqual(await createRepositoryLoader(fetcher)(), []);
});

test("Expired cached cards disappear on failure and successful refresh honors topic removal", async () => {
  let clock = 0, round = 0;
  const load = createRepositoryLoader(async () => {
    round++;
    return round === 1 ? response([repo("old")])
      : round === 2 ? response({}, 503) : response([repo("old", { topics: [] })]);
  }, { now: () => clock });
  assert.equal((await load()).length, 1);
  clock = 60_001; assert.deepEqual(await load(), []);
  clock = 90_002; assert.deepEqual(await load(), []);
});

test("Rate limit Retry-After is respected across reloads; no stale results", async () => {
  let clock = 0, calls = 0;
  const values = new Map();
  const storage = { getItem: (key) => values.get(key), setItem: (key, value) => values.set(key, value) };
  const limited = async () => { calls++; return response({}, 429, { "Retry-After": "120" }); };
  assert.deepEqual(await createRepositoryLoader(limited, { now: () => clock, storage })(), []);
  clock = 119_999;
  assert.deepEqual(await createRepositoryLoader(limited, { now: () => clock, storage })(), []);
  assert.equal(calls, 1);
  clock = 120_001;
  const fresh = createRepositoryLoader(async () => { calls++; return response([repo("new")]); }, { now: () => clock, storage });
  assert.equal((await fresh()).length, 1);
  assert.equal(calls, 2);
});

test("A timed-out fetch aborts, returns promptly and never blocks curated render", async () => {
  let signal;
  const load = createRepositoryLoader((_, init) => {
    signal = init.signal; return new Promise(() => {});
  }, { timeoutMs: 10 });
  assert.deepEqual(await load(), []);
  assert.equal(signal.aborted, true);
});
