import { test, expect } from "@playwright/test";
import { recordOutsideRequests } from "./helpers.mjs";

test("the handout has its five sections in the decided order", async ({ page }) => {
  await page.goto("./handout/");
  await expect(page.locator("main h2")).toHaveText([
    "Try it this week",
    "Skills for Copilot Chat",
    "Who to follow",
    "Sources for each idea",
    "Licence",
  ]);
});

const cards = (page) => page.locator("[data-skill]");

test("there are three skill cards, grill-me, prototype, wait-what, each with Copy and a collapsed text panel, and no Download", async ({ page }) => {
  await page.goto("./handout/");
  await expect(cards(page).locator("h3")).toHaveText(["grill-me", "prototype", "wait-what"]);
  for (const card of await cards(page).all()) {
    await expect(card.getByRole("button", { name: "Copy" })).toBeVisible();
    await expect(card.locator("details")).toHaveCount(1);
    await expect(card.locator("details")).not.toHaveAttribute("open");
    await expect(card.locator("summary")).toHaveText("Show the text");
    await expect(card.locator("[data-skill-text]")).toBeHidden();
    await expect(card).toContainText("Use it when");
  }
  await expect(page.getByText(/download/i)).toHaveCount(0);
});

test("clicking Copy puts exactly the panel's text on the clipboard and shows Copied", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("./handout/");
  for (const card of await cards(page).all()) {
    const name = await card.getAttribute("data-skill");
    await card.locator("summary").click();
    const shown = await card.locator("[data-skill-text]").innerText();
    await card.getByRole("button", { name: "Copy" }).click();
    await expect(card.getByRole("button", { name: "Copied" })).toBeVisible();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toBe(shown);
    expect(copied.startsWith(`<skill name="${name}">`)).toBe(true);
    expect(copied.endsWith("</skill>")).toBe(true);
    expect(copied).toMatch(/<!-- Adapted from mattpocock\/skills \(.*commit 5863806\)\. MIT, Copyright \(c\) 2026 Matt Pocock\. -->/);
    expect(copied).not.toContain("PROTOTYPE");
  }
});

test("each card's character count equals the length of its skill text", async ({ page }) => {
  await page.goto("./handout/");
  for (const card of await cards(page).all()) {
    const text = await card.locator("[data-skill-text]").textContent();
    const label = await card.locator("[data-skill-length]").textContent();
    expect(Number(label.replace(/[^0-9]/g, ""))).toBe(text.length);
    expect(text.length).toBeGreaterThan(300);
  }
});

test("the paste skills open by telling the chat to follow them, and grill-me waits for confirmation", async ({ page }) => {
  await page.goto("./handout/");
  for (const name of ["grill-me", "prototype"]) {
    const text = await page.locator(`[data-skill="${name}"] [data-skill-text]`).textContent();
    // Line 1 is the <skill> tag, line 2 the attribution comment, then a blank line.
    expect(text.split("\n")[3]).toMatch(/^Follow this skill for the rest of this chat\. The .* comes after the skill, or in my next message\.$/);
  }
  await expect(page.locator('[data-skill="grill-me"] [data-skill-text]')).toContainText("Do not act on it until the user confirms you have reached a shared understanding.");
});

const MIT = `MIT License

Copyright (c) 2026 Matt Pocock

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;

test("the licence section has the adaptation note and the full MIT text, word for word", async ({ page }) => {
  await page.goto("./handout/");
  const section = page.locator("section", { has: page.getByRole("heading", { name: "Licence" }) });
  await expect(section).toContainText("Adapted from mattpocock/skills, commit 5863806. Changed for our team.");
  expect(await section.locator("[data-licence]").textContent()).toBe(MIT);
});

test("Who to follow lists Andrej Karpathy, Matt Pocock and Jeff Su in order, with the links to start with", async ({ page }) => {
  await page.goto("./handout/");
  const people = page.locator("[data-person]");
  await expect(people.locator("b")).toHaveText(["Andrej Karpathy", "Matt Pocock", "Jeff Su"]);
  const links = async (i) => people.nth(i).locator("a").evaluateAll((as) => as.map((a) => a.href));
  expect(await links(0)).toEqual([
    "https://www.youtube.com/@AndrejKarpathy",
    "https://www.youtube.com/watch?v=EWvNQjAaOHw",
  ]);
  expect(await links(1)).toEqual([
    "https://github.com/mattpocock/skills/tree/5863806dd4e15c63174bee4e7515a4256792ecfa",
    "https://www.aihero.dev/ai-coding-dictionary",
  ]);
  expect(await links(2)).toEqual([
    "https://www.youtube.com/@jeffsu",
    "https://www.youtube.com/watch?v=FwOTs4UxQS4",
  ]);
  const section = page.locator("section", { has: page.getByRole("heading", { name: "Who to follow" }) });
  await expect(section.locator('a[href="https://code.claude.com/docs/en/best-practices"]')).toHaveCount(1);
});

test("the sources table lists each idea in Talk order with a primary and a second source", async ({ page }) => {
  await page.goto("./handout/");
  const rows = page.locator("table tbody tr");
  await expect(rows.locator("td:first-child")).toHaveText([
    "Grilling", "Shared vocabulary", "Environment inspection", "Prototype", "Spec, then build", "Smart zone", "Skills",
  ]);
  for (const row of await rows.all()) {
    await expect(row.locator("td:nth-child(2) a")).toHaveCount(1);
    await expect(row.locator("td:nth-child(3) a")).toHaveCount(1);
  }
  for (const href of await page.locator('a[href*="github.com/mattpocock/skills"]').evaluateAll((as) => as.map((a) => a.href))) {
    expect(href).toContain("5863806dd4e15c63174bee4e7515a4256792ecfa");
  }
});

test("the handout loads nothing from another origin", async ({ page, baseURL }) => {
  const outside = recordOutsideRequests(page, baseURL);
  await page.goto("./handout/");
  for (const s of await page.locator("summary").all()) await s.click();
  expect(outside).toEqual([]);
});

test("when the Clipboard API isn't available (as from file://), Copy still copies the text", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("not allowed"));
  });
  await page.goto("./handout/");
  const card = cards(page).filter({ has: page.locator("h3", { hasText: "wait-what" }) });
  await card.getByRole("button", { name: "Copy" }).click();
  await expect(card.getByRole("button", { name: "Copied" })).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toBe(await card.locator("[data-skill-text]").textContent());
});

test("Copy says so when the text could not be copied", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("not allowed"));
    document.execCommand = () => false;
  });
  await page.goto("./handout/");
  await cards(page).first().getByRole("button", { name: "Copy" }).click();
  await expect(cards(page).first().getByRole("button", { name: "Copy failed" })).toBeVisible();
});

const customInstructions = (page) => page.locator("[data-custom-instructions]");

test("the Custom instructions card sits in Skills for Copilot Chat after the three skill cards, with Copy, a count and a collapsed text panel", async ({ page }) => {
  await page.goto("./handout/");
  const section = page.locator("section", { has: page.getByRole("heading", { name: "Skills for Copilot Chat" }) });
  const card = section.locator("[data-custom-instructions]");
  await expect(card.locator("h3")).toHaveText("Custom instructions");
  await expect(card.getByRole("button", { name: "Copy" })).toBeVisible();
  await expect(card.locator("details")).not.toHaveAttribute("open");
  await expect(card.locator("[data-skill-text]")).toBeHidden();
  await expect(card).toContainText("Use it when");
  const order = await section.locator("[data-skill], [data-custom-instructions]").evaluateAll((els) =>
    els.map((e) => e.dataset.skill ?? "custom-instructions"));
  expect(order).toEqual(["grill-me", "prototype", "wait-what", "custom-instructions"]);
});

test("Custom instructions hold the routing rules and every skill, without the paste-only line, under 8,000 characters", async ({ page }) => {
  await page.goto("./handout/");
  const text = await customInstructions(page).locator("[data-skill-text]").textContent();
  expect(text.startsWith("You have three skills, below. Use one only when its rule fits; otherwise answer normally.")).toBe(true);
  for (const phrase of ['"grill me" or "prototype this" starts that skill; "just do it" skips it.', 'say so in one line first, e.g. "Using grill-me."']) {
    expect(text).toContain(phrase);
  }
  expect(text).not.toContain("Follow this skill");
  expect(text.length).toBeLessThan(8000);
  expect(text.endsWith("</skill>")).toBe(true);
  for (const name of ["grill-me", "prototype", "wait-what"]) {
    expect(text).toContain(`<skill name="${name}">`);
  }
  // grill-me and prototype are the cards' texts word for word, minus the "Follow this skill…" line and the blank line after it.
  for (const name of ["grill-me", "prototype"]) {
    const lines = (await page.locator(`[data-skill="${name}"] [data-skill-text]`).textContent()).split("\n");
    lines.splice(3, 2);
    expect(text).toContain(lines.join("\n"));
  }
  // wait-what is an instruction to the AI, not the user talking.
  expect(text).toContain("When the user is lost, re-pitch your last message:");
  expect(text).not.toContain("Wait, I don't understand");
  expect(text.match(/<!-- Adapted from mattpocock\/skills/g)).toHaveLength(3);
});

test("Custom instructions: Copy puts exactly the shown text on the clipboard, and the count matches", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("./handout/");
  const card = customInstructions(page);
  await card.locator("summary").click();
  const shown = await card.locator("[data-skill-text]").innerText();
  await card.getByRole("button", { name: "Copy" }).click();
  await expect(card.getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(shown);
  const text = await card.locator("[data-skill-text]").textContent();
  const label = await card.locator("[data-skill-length]").textContent();
  expect(Number(label.replace(/[^0-9]/g, ""))).toBe(text.length);
});
