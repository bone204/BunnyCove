import { chromium } from "playwright";
import path from "path";

const ARTIFACT_DIR = "C:/Users/truon/.gemini/antigravity/brain/f2f9f155-1bf5-4625-bfae-b8341b6e7f7d";

async function runAudit() {
  console.log("Launching Chromium via Playwright...");
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 960 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  console.log("Navigating to http://localhost:3001...");
  await page.goto("http://localhost:3001", { waitUntil: "networkidle" });
  await page.waitForTimeout(800);

  // 1. Capture Light Mode
  const homeLightPath = path.join(ARTIFACT_DIR, "audit_home_light.png");
  await page.screenshot({ path: homeLightPath, fullPage: false });
  console.log(`Saved Home Light screenshot: ${homeLightPath}`);

  // Capture Header controls close-up
  const headerLocator = page.locator("header").first();
  if ((await headerLocator.count()) > 0) {
    const headerLightPath = path.join(ARTIFACT_DIR, "audit_header_controls.png");
    await headerLocator.screenshot({ path: headerLightPath });
    console.log(`Saved Header controls screenshot: ${headerLightPath}`);
  }

  // Capture Create Room button in hover state
  const createBtnLocator = page.locator("main section button").first();
  if ((await createBtnLocator.count()) > 0) {
    await createBtnLocator.hover();
    await page.waitForTimeout(300);
    const createBtnHoverPath = path.join(ARTIFACT_DIR, "audit_create_room_hover.png");
    await createBtnLocator.screenshot({ path: createBtnHoverPath });
    console.log(`Saved Create Room Hover screenshot: ${createBtnHoverPath}`);
  }

  const islesLocator = page.locator("main section").nth(1);
  if ((await islesLocator.count()) > 0) {
    const cardsLightPath = path.join(ARTIFACT_DIR, "audit_cards_light.png");
    await islesLocator.screenshot({ path: cardsLightPath });
    console.log(`Saved Cards Light screenshot: ${cardsLightPath}`);
  }

  const fameLocator = page.locator("main section").nth(2);
  if ((await fameLocator.count()) > 0) {
    const fameLightPath = path.join(ARTIFACT_DIR, "audit_fame_light.png");
    await fameLocator.screenshot({ path: fameLightPath });
    console.log(`Saved Fame Light screenshot: ${fameLightPath}`);
  }

  const loungeLocator = page.locator("main section").nth(3);
  if ((await loungeLocator.count()) > 0) {
    const loungeLightPath = path.join(ARTIFACT_DIR, "audit_lounge_light.png");
    await loungeLocator.screenshot({ path: loungeLightPath });
    console.log(`Saved Lounge Light screenshot: ${loungeLightPath}`);
  }

  // 2. Switch to Dark Mode
  console.log("Switching to Dark Mode...");
  await page.evaluate(() => {
    document.documentElement.classList.add("dark");
    localStorage.setItem("theme", "dark");
  });
  await page.waitForTimeout(600);

  // 3. Capture Dark Mode
  const homeDarkPath = path.join(ARTIFACT_DIR, "audit_home_dark.png");
  await page.screenshot({ path: homeDarkPath, fullPage: false });
  console.log(`Saved Home Dark screenshot: ${homeDarkPath}`);

  if ((await islesLocator.count()) > 0) {
    const cardsDarkPath = path.join(ARTIFACT_DIR, "audit_cards_dark.png");
    await islesLocator.screenshot({ path: cardsDarkPath });
    console.log(`Saved Cards Dark screenshot: ${cardsDarkPath}`);
  }

  if ((await fameLocator.count()) > 0) {
    const fameDarkPath = path.join(ARTIFACT_DIR, "audit_fame_dark.png");
    await fameLocator.screenshot({ path: fameDarkPath });
    console.log(`Saved Fame Dark screenshot: ${fameDarkPath}`);
  }

  await browser.close();
  console.log("UI Audit completed successfully!");
}

runAudit().catch((err) => {
  console.error("Audit failed:", err);
  process.exit(1);
});
