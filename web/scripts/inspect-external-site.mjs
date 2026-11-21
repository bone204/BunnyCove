import { chromium } from "playwright";
import path from "path";

const ARTIFACT_DIR = "C:/Users/truon/.gemini/antigravity/brain/f2f9f155-1bf5-4625-bfae-b8341b6e7f7d";

async function inspectSite() {
  console.log("Launching Chromium to inspect https://longthanh-software.io.vn/vi ...");
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 960 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  try {
    console.log("Navigating to https://longthanh-software.io.vn/vi ...");
    await page.goto("https://longthanh-software.io.vn/vi", { waitUntil: "networkidle", timeout: 30000 });
    await page.waitForTimeout(2000);

    // 1. Capture fullpage and hero section screenshots
    const fullShotPath = path.join(ARTIFACT_DIR, "longthanh_fullpage.png");
    await page.screenshot({ path: fullShotPath, fullPage: true });
    console.log(`Saved fullpage screenshot: ${fullShotPath}`);

    const heroShotPath = path.join(ARTIFACT_DIR, "longthanh_hero.png");
    await page.screenshot({ path: heroShotPath, fullPage: false });
    console.log(`Saved hero screenshot: ${heroShotPath}`);

    // 2. Analyze background elements & CSS styles
    const bgInfo = await page.evaluate(() => {
      const results = [];
      const allElements = Array.from(document.querySelectorAll("body, header, section, div, main"));
      
      for (const el of allElements) {
        const style = window.getComputedStyle(el);
        const bgImg = style.backgroundImage;
        const bgColor = style.backgroundColor;
        const backdropFilter = style.backdropFilter;
        const filter = style.filter;
        const boxSh = style.boxShadow;

        const hasGradient = bgImg && (bgImg.includes("gradient") || bgImg.includes("radial") || bgImg.includes("linear") || bgImg.includes("conic") || bgImg.includes("url"));
        const hasBackdrop = backdropFilter && backdropFilter !== "none";
        const hasSpecialBg = (bgColor && bgColor !== "rgba(0, 0, 0, 0)" && bgColor !== "rgb(255, 255, 255)") || hasGradient || hasBackdrop;

        if (hasSpecialBg && (el.tagName === "SECTION" || el.tagName === "HEADER" || el.id || el.className)) {
          results.push({
            tag: el.tagName,
            id: el.id,
            className: typeof el.className === "string" ? el.className.slice(0, 150) : "",
            backgroundImage: bgImg !== "none" ? bgImg : undefined,
            backgroundColor: bgColor,
            backdropFilter: backdropFilter !== "none" ? backdropFilter : undefined,
            boxShadow: boxSh !== "none" ? boxSh : undefined,
            textSnippet: (el.textContent || "").trim().slice(0, 50),
          });
        }
      }
      return results.slice(0, 30);
    });

    console.log("Extracted Background Details:", JSON.stringify(bgInfo, null, 2));

    // 3. Scroll page to capture highlight sections
    await page.mouse.wheel(0, 800);
    await page.waitForTimeout(1000);
    const midShotPath = path.join(ARTIFACT_DIR, "longthanh_mid.png");
    await page.screenshot({ path: midShotPath, fullPage: false });
    console.log(`Saved mid screenshot: ${midShotPath}`);

    await page.mouse.wheel(0, 1000);
    await page.waitForTimeout(1000);
    const bottomShotPath = path.join(ARTIFACT_DIR, "longthanh_bottom.png");
    await page.screenshot({ path: bottomShotPath, fullPage: false });
    console.log(`Saved bottom screenshot: ${bottomShotPath}`);

  } catch (err) {
    console.error("Error inspecting site:", err);
  } finally {
    await browser.close();
  }
}

inspectSite();
