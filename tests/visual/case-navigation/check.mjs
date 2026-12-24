import { createRequire } from "node:module";
import { join } from "node:path";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";

const require = createRequire(import.meta.url);
const { chromium } = require(join(process.env.PLAYWRIGHT_FIXTURE_PATH, "node_modules", "playwright"));
const output = "case-navigation-visual-results";
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const summary = [];
try {
  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [1440, 900]]) {
    for (const theme of ["light", "dark"]) {
      const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 1024, serviceWorkers: "block" });
      const denied = [];
      await context.route("**/*", (route) => {
        const url = new URL(route.request().url());
        if (url.hostname === "127.0.0.1" && url.port === "19884") return route.continue();
        if (["blob:", "data:"].includes(url.protocol)) return route.continue();
        denied.push(url.origin);
        return route.abort();
      });
      await context.routeWebSocket("**/*", (socket) => {
        const url = new URL(socket.url());
        if (url.hostname === "127.0.0.1" && url.port === "19884") socket.connectToServer();
        else { denied.push(url.origin); socket.close(); }
      });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
      await page.goto("http://127.0.0.1:19884/?theme=" + theme);
      await page.getByRole("heading", { name: "Documents", exact: true }).waitFor();
      const back = page.getByRole("button", { name: "Go back to the previous page" });
      const reminders = page.getByRole("button", { name: "Reminders", exact: true });
      const settings = page.getByRole("button", { name: "Settings and tools", exact: true });
      const result = page.locator("#fixture-result");
      const dock = page.getByRole("navigation", { name: "Main navigation", exact: true });
      const measured = {};
      async function checkTarget(label, locator) {
        assert(await locator.isVisible(), label + " not visible");
        const bounds = await locator.evaluate((element) => {
          const r = element.getBoundingClientRect();
          return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom };
        });
        assert(bounds.w >= 44 && bounds.h >= 44, label + " too small: " + JSON.stringify(bounds));
        assert(bounds.x >= -1 && bounds.right <= width + 1, label + " clipped horizontally");
        assert(bounds.y >= -1 && bounds.bottom <= height + 1, label + " clipped vertically");
        measured[label] = bounds;
        return bounds;
      }
      await checkTarget("back", back);
      await checkTarget("reminders", reminders);
      if (width < 1024) await checkTarget("settings", settings);
      else assert.equal(await settings.count(), 0);
      const stem = output + "/" + width + "x" + height + "-" + theme;
      await page.screenshot({ path: stem + "-header.png", animations: "disabled" });

      let reached = false;
      for (let i = 0; i < 20; i++) {
        await page.keyboard.press("Tab");
        if (await reminders.evaluate((element) => document.activeElement === element)) {
          reached = true;
          break;
        }
      }
      assert(reached, "Reminders not keyboard reachable");
      const focus = await reminders.evaluate((element) => ({
        visible: element.matches(":focus-visible"), shadow: getComputedStyle(element).boxShadow,
        outline: getComputedStyle(element).outlineStyle,
      }));
      assert(focus.visible && (focus.shadow !== "none" || focus.outline !== "none"));
      await page.screenshot({ path: stem + "-focus.png", animations: "disabled" });
      await page.keyboard.press("Enter");
      assert.equal(await result.textContent(), "reminders");
      await back.click();
      await page.getByRole("heading", { name: "Case overview", exact: true }).waitFor();
      assert.equal(await result.textContent(), "back");

      if (width < 1024) {
        await settings.click();
        assert.equal(await result.textContent(), "settings");
        const names = [["Home", "home"], ["Documents", "documents"], ["Timeline", "timeline"],
          ["Finances", "finances"], ["Review", "review"], ["Packet", "packet"]];
        const geometries = [];
        for (const [label] of names) {
          const control = dock.getByRole("button", { name: label, exact: true });
          geometries.push(await checkTarget("dock " + label, control));
          const labelWidth = await control.locator("span.max-w-full").evaluate((element) => ({
            visible: element.clientWidth, content: element.scrollWidth,
          }));
          assert(labelWidth.content <= labelWidth.visible + 1, "Dock label truncates: " + label + " " + JSON.stringify(labelWidth));
        }
        const add = dock.getByRole("button", { name: "Add evidence or case information" });
        geometries.push(await checkTarget("dock add", add));
        geometries.sort((a, b) => a.x - b.x);
        for (let i = 1; i < geometries.length; i++) {
          assert(geometries[i - 1].right <= geometries[i].x + 1, "Dock targets overlap");
        }
        // Actual component callbacks; the fixture never opens a real case view.
        for (const [label, id] of names) {
          const control = dock.getByRole("button", { name: label, exact: true });
          await control.click();
          assert.equal(await result.textContent(), "tab:" + id);
          assert.equal(await control.getAttribute("aria-current"), "page");
        }
        await add.click();
        assert.equal(await result.textContent(), "add");
        await dock.getByRole("button", { name: "Home", exact: true }).click();
        await page.screenshot({ path: stem + "-dock.png", animations: "disabled" });
      } else {
        assert.equal(await dock.count(), 0, "Desktop should not render a visible phone dock");
      }

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert(overflow <= 1, "Horizontal overflow " + overflow);
      assert.deepEqual(denied, [], "Fixture attempted external network");
      assert.deepEqual(errors, [], "Browser exception or console error");
      summary.push({ width, height, theme, measured, focus, overflow, errors, denied });
      console.log("CASE NAVIGATION VERIFIED", JSON.stringify({ width, height, theme, count: Object.keys(measured).length, overflow }));
      await context.close();
    }
  }
} finally {
  await browser.close();
  await writeFile(join(output, "summary.json"), JSON.stringify(summary, null, 2));
}
