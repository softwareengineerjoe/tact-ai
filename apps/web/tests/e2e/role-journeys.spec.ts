import { expect, test, type Page } from "@playwright/test";

// One journey per demo role: enter from the welcome card, land on the role's
// home, and open every sidebar destination without hitting a forbidden page.
// Needs the API on :8000 seeded with the demo data (Project Helios, Daniel Cruz).

interface RoleJourney {
  label: string;
  landing: string;
  nav: string[];
}

const ROLES: Record<string, RoleJourney> = {
  organization_admin: {
    label: "Organization Administrator",
    landing: "/dashboard",
    nav: ["Dashboard", "Projects", "People", "Tickets", "Assistant"],
  },
  resource_manager: {
    label: "Resource Manager",
    landing: "/dashboard",
    nav: ["Dashboard", "Projects", "People", "Assistant"],
  },
  project_manager: {
    label: "Project Manager",
    landing: "/dashboard",
    nav: ["Dashboard", "Projects", "People", "Tickets", "Assistant"],
  },
  executive_viewer: {
    label: "Executive Viewer",
    landing: "/dashboard",
    nav: ["Dashboard", "Projects", "Assistant"],
  },
  team_member: {
    label: "Team Member",
    landing: "/my-work",
    nav: ["My work", "Projects", "Tickets", "Assistant"],
  },
};

const FORBIDDEN = /isn.t part of the .* view/i;

async function enterAs(page: Page, label: string) {
  await page.addInitScript(() => {
    localStorage.setItem("tact-ai.tutorial-done", "true");
  });
  await page.goto("/welcome");
  // The welcome page previews a role in a tab, then "Explore as" enters it.
  await page.getByRole("tab", { name: new RegExp(`^${label}`, "i") }).click();
  await page
    .getByRole("button", { name: new RegExp(`explore as ${label}`, "i") })
    .click();
}

async function expectSinglePageHeading(page: Page) {
  await expect(page.locator("h1")).toHaveCount(1);
  const heading = (await page.locator("h1").innerText()).trim();
  expect(await page.title()).toMatch(/ · TACT AI$/);
  return heading;
}

for (const [key, journey] of Object.entries(ROLES)) {
  test(`${key}: lands on ${journey.landing} and every nav item opens`, async ({
    page,
  }) => {
    await enterAs(page, journey.label);
    await expect(page).toHaveURL(new RegExp(`${journey.landing}$`));
    await expectSinglePageHeading(page);

    const nav = page.getByRole("navigation", { name: "Primary" });
    await expect(nav.getByRole("link")).toHaveText(journey.nav);

    const titles = new Set<string>();
    for (const name of journey.nav) {
      await nav.getByRole("link", { name, exact: true }).click();
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.getByText(FORBIDDEN)).toHaveCount(0);
      await expect(page.locator("h1")).not.toHaveText(FORBIDDEN);
      await page.waitForLoadState("networkidle");
      titles.add(await page.title());
    }
    // Each destination has its own document title.
    expect(titles.size).toBe(journey.nav.length);
  });
}

test("team_member: sees Daniel Cruz and only the assigned project", async ({
  page,
}) => {
  await enterAs(page, "Team Member");
  await expect(page).toHaveURL(/\/my-work$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "My work" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /viewing as daniel cruz · team member/i }),
  ).toBeVisible();
  // The static "Viewing as" card in the sidebar is gone.
  await expect(page.getByLabel("Sidebar").getByText(/viewing as/i)).toHaveCount(
    0,
  );

  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("link", { name: "Projects", exact: true })
    .click();
  await expect(page.getByText("Projects you're assigned to.")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Project Helios", exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByRole("list", { name: /project/i })
      .or(page.locator("main ul > li")),
  ).toHaveCount(1);
  await expect(
    page.getByRole("link", { name: "Project Atlas", exact: true }),
  ).toHaveCount(0);
});

test("team_member: a project they are not assigned to is not found", async ({
  page,
  request,
}) => {
  // Look the id up as a manager (read only), then open it as the team member.
  const response = await request.get("http://localhost:8000/api/v1/projects", {
    headers: { "X-Demo-Role": "project_manager" },
  });
  const projects = (await response.json()) as {
    items: { id: string; name: string }[];
  };
  const atlas = projects.items.find((p) => p.name === "Project Atlas");
  expect(atlas).toBeTruthy();

  await enterAs(page, "Team Member");
  await expect(page).toHaveURL(/\/my-work$/);
  await page.goto(`/projects/${atlas!.id}`);
  await expect(
    page.getByRole("heading", { level: 1, name: "Project not found" }),
  ).toBeVisible();
  await expect(page.getByText("Staffing")).toHaveCount(0);
});

test('team_member: tickets default to "Assigned to me"', async ({ page }) => {
  await enterAs(page, "Team Member");
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("link", { name: "Tickets", exact: true })
    .click();
  await expect(
    page.getByRole("checkbox", { name: "Assigned to me" }),
  ).toBeChecked();
});
