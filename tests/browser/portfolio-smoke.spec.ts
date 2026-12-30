import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

const owner = "Esakkiraja-28";
const curated = ["Event Registration Management System", "Digital Portfolio", "Smart Lab Attendance System"];

function repo(name: string, fields: Record<string, unknown> = {}) {
  return {
    name,
    owner: { login: owner },
    private: false,
    visibility: "public",
    fork: false,
    size: 42,
    topics: ["portfolio"],
    html_url: `https://github.com/${owner}/${name}`,
    description: "Synthetic fixture, not a real repository.",
    language: "JavaScript",
    homepage: "https://example.org/demo",
    ...fields,
  };
}

// Every test uses the actual production build on loopback. External fonts/icons
// and GitHub are intercepted so the suite cannot require or mutate live services.
async function mockNetwork(page: Page, data: unknown = [], status = 200) {
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === "http://127.0.0.1:4179") return route.continue();
    if (url.origin === "https://api.github.com" && url.pathname.toLowerCase() === `/users/${owner.toLowerCase()}/repos`) {
      return route.fulfill({ status, json: data, headers: { "access-control-allow-origin": "*" } });
    }
    return route.abort();
  });
}

function runtimeErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

async function goToCard(page: Page) {
  await page.goto("/#frontend");
  await page.locator("#frontend").scrollIntoViewIfNeeded();
  await expect(page.getByRole("button", { name: "Show Card", exact: true })).toBeVisible();
}

const card = (page: Page) => page.locator("[data-hanging-card-state]");
const show = (page: Page) => page.getByRole("button", { name: "Show Card", exact: true });
const hide = (page: Page) => page.getByRole("button", { name: "Hide Card", exact: true });

async function expectFallback(page: Page) {
  await expect(card(page)).toHaveAttribute("data-hanging-card-state", "fallback");
  const portrait = page.getByRole("img", { name: "Esakki Raja ID card" });
  await expect(portrait).toBeVisible();
  await expect.poll(() => portrait.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await expect(card(page).locator("canvas")).toHaveCount(0);
  await expect(hide(page)).toHaveAttribute("aria-expanded", "true");
}

async function expectCurated(page: Page) {
  for (const title of curated) await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Read Smart Lab Attendance System case study" }))
    .toHaveAttribute("href", "/projects/smart-lab-attendance-system");
  await expect(page.getByRole("link", { name: "Read Event Registration Management System case study" }))
    .toHaveAttribute("href", "/projects/event-registration-system");
}

async function webGL2Available(page: Page) {
  return page.evaluate(() => {
    const context = document.createElement("canvas").getContext("webgl2");
    if (!context) return false;
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  });
}

test("Show Card survives missing WebGL, repeated toggles and About navigation", async ({ page }) => {
  const errors = runtimeErrors(page);
  await mockNetwork(page);
  await page.addInitScript(() => {
    const native = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type: string, ...args: unknown[]) {
      if (/webgl/i.test(type)) return null;
      return Reflect.apply(native, this, [type, ...args]);
    } as typeof native;
  });
  await goToCard(page);
  for (let i = 0; i < 2; i++) {
    await show(page).click();
    await expectFallback(page);
    await hide(page).click();
    await expect(card(page)).toHaveCount(0);
    await expect(show(page)).toHaveAttribute("aria-expanded", "false");
  }
  await page.getByRole("button", { name: "About Me", exact: true }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.getByRole("heading", { name: "About Myself." })).toBeVisible();
  expect(errors).toEqual([]);
});

test("Show Card also survives a blocked lazy 3D download", async ({ page }) => {
  const errors = runtimeErrors(page);
  await mockNetwork(page);
  await page.route("**/assets/BandCard-*.js", (route) => route.abort());
  await goToCard(page);
  test.skip(!(await webGL2Available(page)), "Browser has no WebGL 2; fallback test covers it.");
  await show(page).click();
  await expectFallback(page);
  await hide(page).click();
  await expect(card(page)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "About Me", exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("Genuine 3D card loads and closes when WebGL is available", async ({ page }) => {
  const errors = runtimeErrors(page);
  await mockNetwork(page);
  await goToCard(page);
  test.skip(!(await webGL2Available(page)), "Browser has no WebGL 2; fallback test covers it.");
  await show(page).click();
  await expect(card(page)).toHaveAttribute("data-hanging-card-state", "3d", { timeout: 25_000 });
  await expect(card(page).locator("canvas")).toBeVisible();
  await hide(page).click();
  await expect(card(page)).toHaveCount(0);
  await expect(show(page)).toBeVisible();
  expect(errors).toEqual([]);
});

test("About renders on mobile; resume downloads a real PDF and Back navigates home", async ({ page }) => {
  const errors = runtimeErrors(page);
  await mockNetwork(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/about");
  await expect(page.getByRole("heading", { name: "About Myself." })).toBeVisible();
  for (const title of ["Education", "Experience", "Technical strengths"]) {
    await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
  }
  const portrait = page.getByRole("img", { name: "Esakki Raja", exact: true });
  await expect.poll(() => portrait.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const resume = page.getByRole("link", { name: "Download Resume (PDF)" });
  await expect(resume).toHaveAttribute("href", "/assets/Esakki_Raja_Resume.pdf");
  const [download] = await Promise.all([page.waitForEvent("download"), resume.click()]);
  expect(download.suggestedFilename()).toBe("Esakki_Raja_Resume.pdf");
  const bytes = await readFile(await download.path());
  expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  expect(errors).toEqual([]);
});

test("Projects append only tagged public repos and preserve card/case-study links", async ({ page }) => {
  const errors = runtimeErrors(page);
  await mockNetwork(page, [
    repo("Smoke-Demo"),
    repo("No-Topic", { topics: [] }),
    repo("Private-Project", { private: true }),
    repo("Fork-Project", { fork: true }),
    repo("Empty-Project", { size: 0 }),
    repo("EventRegistrationSystem"),
    repo("No-Demo", { description: "<img src=x onerror=alert(1)>", homepage: "javascript:alert(1)" }),
  ]);
  await page.goto("/#showcase");
  await expectCurated(page);
  await expect(page.getByRole("heading", { name: "Smoke Demo", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open Smoke Demo GitHub repository" }))
    .toHaveAttribute("href", `https://github.com/${owner}/Smoke-Demo`);
  await expect(page.getByRole("link", { name: "Open Smoke Demo website" })).toHaveAttribute("href", "https://example.org/demo");
  for (const title of ["No Topic", "Private Project", "Fork Project", "Empty Project", "EventRegistrationSystem"]) {
    await expect(page.getByRole("heading", { name: title, exact: true })).toHaveCount(0);
  }
  await expect(page.getByRole("heading", { name: "Event Registration Management System", exact: true })).toHaveCount(1);
  await expect(page.getByText("<img src=x onerror=alert(1)>", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open No Demo website" })).toHaveCount(0);
  await page.getByRole("link", { name: "Read Smart Lab Attendance System case study" }).click();
  await expect(page).toHaveURL(/\/projects\/smart-lab-attendance-system$/);
  await expect(page.getByRole("heading", { name: "Smart Lab Attendance System", exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("GitHub API failure keeps original project cards available", async ({ page }) => {
  const errors = runtimeErrors(page);
  await mockNetwork(page, { message: "Simulated service outage" }, 503);
  const failedResponse = page.waitForResponse((response) => response.url().startsWith("https://api.github.com/") && response.status() === 503);
  await page.goto("/#showcase");
  await failedResponse;
  await expectCurated(page);
  await expect(page.getByRole("link", { name: /Open .* GitHub repository/ })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("Both case study PDFs download correctly on desktop and mobile", async ({ page }) => {
  const errors = runtimeErrors(page);
  await mockNetwork(page);
  for (const [slug, title, filename, width] of [
    ["smart-lab-attendance-system", "Smart Lab Attendance System", "SLAS_Case_Study.pdf", 1440],
    ["event-registration-system", "Event Registration Management System", "Event_Registration_Case_Study.pdf", 390],
  ] as const) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/projects/" + slug);
    await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const pdf = page.getByRole("link", { name: "Download case study (PDF)", exact: true });
    await expect(pdf).toHaveAttribute("href", "/assets/" + filename);
    const [download] = await Promise.all([page.waitForEvent("download"), pdf.click()]);
    expect(download.suggestedFilename()).toBe(filename);
    expect((await readFile(await download.path())).subarray(0, 5).toString()).toBe("%PDF-");
    await expect(page.getByRole("link", { name: "Back to showcase" })).toBeVisible();
  }
  await page.getByRole("link", { name: "Next case study" }).click();
  await expect(page).toHaveURL(/\/projects\/smart-lab-attendance-system$/);
  expect(errors).toEqual([]);
});

test("Project search filters curated and synced cards, supports clear and does not change certificates", async ({ page }) => {
  const errors = runtimeErrors(page);
  await mockNetwork(page, [repo("Search-Demo", { description: "Synthetic machine learning fixture", language: "Python" })]);
  await page.goto("/#showcase");
  await expect(page.getByRole("heading", { name: "Search Demo", exact: true })).toBeVisible();
  const search = page.getByLabel("Search projects", { exact: true });
  await search.fill("  sLaS ");
  await expect(page.getByRole("heading", { name: "Smart Lab Attendance System", exact: true })).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("Showing 1 of 4 projects");
  await expect(page.getByRole("link", { name: "Read Smart Lab Attendance System case study" })).toBeVisible();
  await search.fill("python");
  await expect(page.getByRole("heading", { name: "Search Demo", exact: true })).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("Showing 2 of 4 projects");
  await search.fill("machine learning");
  await expect(page.getByRole("status")).toHaveText("Showing 1 of 4 projects");
  await search.fill("EventRegistrationSystem");
  await expect(page.getByRole("heading", { name: "Event Registration Management System", exact: true })).toBeVisible();
  await search.fill("no_such_project");
  await expect(page.getByText("No matching projects", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Show all projects" }).click();
  await expect(page.getByRole("status")).toHaveText("Showing 4 of 4 projects");
  await expect(search).toBeFocused();
  await search.fill("react");
  await search.press("Escape");
  await expect(search).toHaveValue("");
  await search.fill("java");
  await page.getByRole("button", { name: "Clear project search" }).click();
  await expectCurated(page);
  await page.getByRole("button", { name: "Certificates", exact: true }).click();
  await expect(page.getByRole("group", { name: "Filter certificates" })).toBeVisible();
  await expect(search).toHaveCount(0);
  await page.getByRole("button", { name: "Projects", exact: true }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(search).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});
