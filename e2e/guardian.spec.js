import { test, expect } from "@playwright/test";

const PASSWORD = "local-test-only";
let accounts = 0;

test.beforeEach(async ({ page }) => {
    // The tests do not need the map images
    await page.route("https://tile.openstreetmap.org/**", route => route.abort());
});

async function register(page) {
    const email = `parent${++accounts}@example.com`;

    await page.goto("/register");
    await page.getByLabel("Full name").fill("Test Parent");
    await page.getByLabel("Email address").fill(email);
    await page.getByLabel("Password").fill(PASSWORD);
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.getByRole("heading", { name: "Family overview" })).toBeVisible();
    return email;
}

async function login(page, email, password) {
    await page.getByLabel("Email address").fill(email);
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: "Log in" }).click();
}

// Uses the login of the page
async function api(page, method, path, data) {
    const cookies = await page.context().cookies();
    const token = cookies.find(cookie => cookie.name === "XSRF-TOKEN").value;
    const response = await page.request.fetch(`/api${path}`, {
        method, data, headers: { "X-XSRF-TOKEN": token }
    });
    expect(response.ok(), `${method} ${path}`).toBe(true);
    return response.status() === 204 ? null : response.json();
}

test("an account can log out and log in again", async ({ page }) => {
    const email = await register(page);
    await expect(page.getByText("No children added yet")).toBeVisible();

    await page.getByRole("button", { name: "Log out" }).click();
    await expect(page).toHaveURL("/login");

    await login(page, email, PASSWORD);
    await expect(page.getByRole("heading", { name: "Family overview" })).toBeVisible();
});

test("without a login every page goes to the login page", async ({ page }) => {
    for (const path of ["/", "/children/2", "/profile"]) {
        await page.goto(path);
        await expect(page).toHaveURL("/login");
    }
});

test("the site explains why a login failed", async ({ page }) => {
    await page.goto("/login");

    for (let attempt = 0; attempt < 5; attempt++) {
        await login(page, "nobody@example.com", "wrong-password");
        await expect(page.getByRole("alert")).toHaveText("Wrong email or password");
    }
    await login(page, "nobody@example.com", "wrong-password");
    await expect(page.getByRole("alert")).toHaveText("Too many attempts. Try again in 15 minutes");
});

test("a child of another family is not found", async ({ page }) => {
    await register(page);
    await page.goto("/children/2");
    await expect(page.getByText("Child not found.")).toBeVisible();
});

test("the browser blocks nothing that the site needs", async ({ page }) => {
    const blocked = [];
    page.on("console", message => {
        if (/Content Security Policy|integrity/.test(message.text())) blocked.push(message.text());
    });

    await page.goto("/login");
    await page.getByRole("button", { name: "Try the demo" }).click();
    await expect(page.locator(".leaflet-container")).toBeVisible();
    for (const name of ["Children", "Safe Zones", "Calendar", "Profile", "Settings", "About Us"]) {
        await page.getByRole("link", { name, exact: true }).click();
        await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible();
    }
    await page.goto("/children/2");
    await expect(page.locator(".leaflet-container")).toBeVisible();

    expect(blocked).toEqual([]);
});

test("a second SOS gives a new alert", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: "Try the demo" }).click();
    await expect(page.getByRole("heading", { name: "Family overview" })).toBeVisible();
    // Opens the page again, to know that the first check of the children was done
    const checked = page.waitForResponse("**/api/children");
    await page.reload();
    await checked;

    await api(page, "POST", "/children/2/sos");
    const alert = page.getByRole("alertdialog");
    await expect(alert).toContainText("Mia sent an SOS!");

    // While the first alert is still open: one alert, with the new text
    await api(page, "POST", "/children/2/sos");
    await expect(alert).toContainText("Mia sent another SOS!");
    await expect(alert).toHaveCount(1);

    await alert.getByRole("button", { name: "Dismiss" }).click();
    await api(page, "DELETE", "/children/2/sos");
    await expect(alert).toHaveCount(0);
});

test("the older events load with the button", async ({ page }) => {
    await register(page);
    const child = await api(page, "POST", "/children", { name: "Zoe", age: 7 });
    await api(page, "POST", `/children/${child.id}/locations`, { lat: 38.7, lng: -9.1 });
    // More than one page of the API, which has 50
    for (let i = 0; i < 65; i++) {
        await api(page, "POST", `/children/${child.id}/sos`);
    }

    await page.goto(`/children/${child.id}`);
    const events = page.locator(".location-activity-events .location-event");
    const more = page.getByRole("button", { name: "Show more" });

    for (const shown of [10, 20, 30, 40, 50, 60]) {
        await expect(events).toHaveCount(shown);
        await more.click();
    }
    await expect(events).toHaveCount(65);
    await expect(more).toHaveCount(0);

    // The automatic refresh keeps the older events
    await page.waitForResponse(`**/api/children/${child.id}/events`);
    await page.waitForResponse(`**/api/children/${child.id}/events`);
    await expect(events).toHaveCount(65);
});

test("a session that ended goes back to the login page", async ({ page }) => {
    await register(page);
    await page.context().clearCookies({ name: "JSESSIONID" });
    await expect(page).toHaveURL("/login");
});
