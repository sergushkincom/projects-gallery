import { existsSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import {
  filterProjects,
  matchesQuery,
  parseTopics,
  projectPath,
  projects,
  topicCount,
  topics,
} from "@/data/projects";

/** What a visitor does. Expected numbers come from the same list the page was built with. */
const total = projects.length;
const first = projects[0];
const errors: string[] = [];

test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test.afterEach(() => expect(errors).toEqual([]));

test("every project has its own address, links and picture", () => {
  const unique = (values: string[]) => expect(new Set(values).size).toBe(values.length);
  unique(projects.map((project) => project.slug));
  unique(projects.map((project) => project.liveUrl));
  for (const project of projects) {
    expect(project.topics.length, project.slug).toBeGreaterThan(0);
    expect(project.liveUrl, project.slug).toMatch(/^https:\/\//);
    expect(project.repoUrl, project.slug).toMatch(/^https:\/\/github\.com\/sergushkincom\//);
    expect(project.imageAlt.trim(), project.slug).not.toBe("");
    expect(existsSync(join(process.cwd(), "public", project.image)), project.image).toBe(true);
  }
});

test("search needs every word, in any order and case", () => {
  const words = first.name.split(/\s+/);
  expect(matchesQuery(first, words.toReversed().join("  ").toUpperCase())).toBe(true);
  expect(matchesQuery(first, `${first.name} nothing-has-this-word`)).toBe(false);
  expect(filterProjects(projects, [], "   ")).toHaveLength(total);
});

test("unknown topics in the address are ignored", () => {
  expect(parseTopics(["nope", topics[1].id, topics[0].id, topics[1].id])).toEqual([topics[0].id, topics[1].id]);
});

test("every project is on the page with its three links", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("[data-slug]")).toHaveCount(total);
  const card = page.locator(`[data-slug="${first.slug}"]`);
  await expect(card.getByRole("link", { name: first.name, exact: true })).toHaveAttribute("href", new RegExp(`^${projectPath(first.slug)}/?$`));
  await expect(card.getByRole("link", { name: /live demo/ })).toHaveAttribute("href", first.liveUrl);
  await expect(card.getByRole("link", { name: /repository/ })).toHaveAttribute("href", first.repoUrl);
});

for (const topic of topics) {
  test(`${topic.label} shows its projects, and Back undoes it`, async ({ page }) => {
    await page.goto("/");
    await page.locator(`[data-chip="${topic.id}"]`).click();
    await expect(page).toHaveURL(new RegExp(`topic=${topic.id}`));
    await expect(page.locator("[data-slug]")).toHaveCount(topicCount(topic.id));
    await page.goBack();
    await expect(page.locator("[data-slug]")).toHaveCount(total);
  });
}

test("a shared link opens with the same filter and search", async ({ page }) => {
  const topic = first.topics[0];
  await page.goto(`/?topic=${topic}&q=${encodeURIComponent(first.slug)}`);
  await expect(page.getByRole("searchbox", { name: "Search prototypes" })).toHaveValue(first.slug);
  await expect(page.locator(`[data-chip="${topic}"]`)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-slug]")).toHaveCount(filterProjects(projects, [topic], first.slug).length);
});

test("a search with no result offers a way back", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("searchbox", { name: "Search prototypes" });
  // The shortcut works once the page's code is running.
  await expect(async () => {
    await page.keyboard.press("/");
    await expect(search).toBeFocused({ timeout: 250 });
  }).toPass();
  await search.fill("nothing has this word");
  await expect(page.getByText("No prototypes match")).toBeVisible();
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(page.locator("[data-slug]")).toHaveCount(total);
});

test("Surprise me picks one, and Escape lets it go", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Surprise me" }).click();
  await expect(page.locator("li[data-picked]")).toHaveCount(1);
  await expect(page).toHaveURL(/pick=/);
  await page.keyboard.press("Escape");
  await expect(page.locator("li[data-picked]")).toHaveCount(0);
  await expect(page).not.toHaveURL(/pick=/);
});

for (const project of projects) {
  test(`${project.name} has its own page`, async ({ page }) => {
    const response = await page.goto(projectPath(project.slug));
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(project.name);
    await expect(page.locator(`a[href="${project.liveUrl}"]`).first()).toBeVisible();
  });
}
