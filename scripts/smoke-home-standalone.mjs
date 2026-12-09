// Smoke test for the home-only standalone file, opened from disk:
// the hero is visible, no image is broken, and nothing on the page navigates,
// opens or changes when clicked or keyed. Run after build:home-standalone.
import { createRequire } from "node:module";
import { statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const file = resolve(root, "artifact-home/standalone/bruder-home-coming-soon.html");
const url = pathToFileURL(file).href;
const fails = [];
const check = (ok, msg) => (ok ? console.log(`  ok   ${msg}`) : (fails.push(msg), console.log(`  FAIL ${msg}`)));

const mb = statSync(file).size / 1e6;
check(mb < 25, `file is ${mb.toFixed(1)} MB, under 25 MB`);

const browser = await chromium.launch();
for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  console.log(`\n${viewport.width} x ${viewport.height}`);
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage();
  const errors = [];
  const requests = [];
  let popups = 0;
  let dialogs = 0;
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("request", (r) => requests.push(r.url()));
  page.on("popup", () => popups++);
  page.on("dialog", (d) => (dialogs++, d.dismiss()));
  await page.goto(url);
  await page.waitForTimeout(3000);

  // Hero
  const hero = await page.evaluate(() => {
    const h1 = document.getElementById("hero-title");
    const r = h1?.getBoundingClientRect();
    const img = document.querySelector("section[aria-labelledby=hero-title] img");
    const ir = img?.getBoundingClientRect();
    return {
      text: h1?.textContent?.replace(/\s+/g, " ").trim(),
      inView: !!r && r.top >= 0 && r.bottom <= innerHeight && r.width > 0,
      img: !!img && img.complete && img.naturalWidth > 0,
      // Full width to the fold; on an upright screen it may start lower, below the copy.
      fills: !!ir && (ir.top <= 0 || innerWidth < innerHeight * 1.2) && ir.top < innerHeight * 0.6 && ir.left <= 0 && ir.right >= innerWidth - 1 && ir.bottom >= innerHeight - 1,
      mode: document.querySelector("section[aria-labelledby=hero-title]")?.getAttribute("data-mode"),
      actions: [...document.querySelectorAll("section[aria-labelledby=hero-title] [data-link]")].every((a) => {
        const b = a.getBoundingClientRect();
        return b.height > 0 && b.top >= 0 && b.bottom <= innerHeight;
      }),
      notice: !!document.querySelector("header [role=status]"),
    };
  });
  check(hero.text === "The Next Chapter Of Expedition Begins Soon", `hero heading reads "${hero.text}"`);
  check(hero.inView, "hero heading is on the first screen");
  check(hero.actions, "hero actions are on the first screen, without scrolling");
  check(!hero.notice, "no region notice under the header");
  check(hero.img, "hero photograph loaded");
  check(hero.fills || hero.mode === "stack", `hero photograph fills the first screen to the fold (layout: ${hero.mode})`);

  // Scroll the whole page so every lazy image and film loads.
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height + viewport.height; y += 350) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(90);
  }
  await page.waitForTimeout(1500);
  const media = await page.evaluate(() => {
    const imgs = [...document.images];
    const broken = imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc.slice(0, 60) || i.alt);
    const pending = imgs.filter((i) => !i.complete).length;
    const vids = [...document.querySelectorAll("video")];
    const badVid = vids.filter((v) => v.error).length;
    return { count: imgs.length, broken, pending, videos: vids.length, badVid };
  });
  check(media.broken.length === 0, `no broken images (${media.count} images${media.broken.length ? ": " + media.broken.join(", ") : ""})`);
  check(media.badVid === 0, `no broken films (${media.videos} films)`);
  check(!requests.some((u) => !u.startsWith("data:") && !u.startsWith("blob:") && u !== url), "no request leaves the file");

  // Nothing is a link or in the tab order.
  const links = await page.evaluate(() => ({
    hrefs: document.querySelectorAll("a[href], area[href]").length,
    tabbable: [...document.querySelectorAll("a, button, input, select, textarea, summary, [tabindex]")].filter((e) => e.tabIndex >= 0).length,
  }));
  check(links.hrefs === 0, `no element has an href (${links.hrefs})`);
  check(links.tabbable === 0, `nothing is in the tab order (${links.tabbable})`);

  // Click every control, link and label where it is drawn.
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  const snapshot = () =>
    page.evaluate(() => ({
      url: location.href,
      menu: document.getElementById("site-menu")?.hidden,
      listbox: !!document.querySelector("[role=listbox]"),
      dialogs: document.querySelectorAll("dialog[open], [role=dialog]:not([hidden]), [aria-modal=true]:not([hidden])").length,
      pressed: [...document.querySelectorAll("[aria-pressed=true]")].length,
      checked: [...document.querySelectorAll("input:checked")].map((i) => i.name + i.value).join(),
      selects: [...document.querySelectorAll("select")].map((s) => s.value).join(),
      region: localStorage.getItem("bruder-proto-region"),
      // Text in the DOM, whatever is scrolled into view (scroll-driven sections show and
      // hide text). Figures are left out: they count up and reset with the scroll.
      main: document.getElementById("main").textContent.replace(/[\d,.]/g, ""),
    }));
  const before = await snapshot();
  const targets = await page.evaluate(() =>
    [...document.querySelectorAll("a, button, select, input, label, summary, [role=option], [data-link]")]
      .map((e, i) => (e.setAttribute("data-smoke", String(i)), i)),
  );
  let clicked = 0;
  for (const i of targets) {
    const el = page.locator(`[data-smoke="${i}"]`);
    const box = await el.evaluate((e) => {
      e.scrollIntoView({ block: "center" });
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.height > 0 ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
    });
    if (!box) continue;
    await page.mouse.click(box.x, box.y);
    clicked++;
  }
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Space");
  await page.waitForTimeout(500);
  const after = await snapshot();
  console.log(`  clicked ${clicked} controls, links and labels`);
  check(after.url === before.url, "the address never changed");
  check(after.menu === true, "the header menu never opened");
  check(!after.listbox, "the language list never opened");
  check(after.dialogs === 0 && dialogs === 0 && popups === 0, "no dialog, modal or window opened");
  check(after.pressed === before.pressed, "no toggle (sound, film) changed");
  check(after.checked === before.checked && after.selects === before.selects, "no field, option or select changed");
  check(after.region === before.region, "the region never changed");
  check(after.main === before.main, "the page content never changed");
  if (after.main !== before.main) {
    let i = 0;
    while (after.main[i] === before.main[i]) i++;
    console.log(`       first difference: "${before.main.slice(i - 40, i + 60)}" became "${after.main.slice(i - 40, i + 60)}"`);
  }
  const active = await page.evaluate(() => document.activeElement?.tagName);
  check(active === "BODY" || active === "MAIN", `nothing took focus (${active})`);
  check(errors.length === 0, `no script errors${errors.length ? ": " + errors.slice(0, 3).join(" | ") : ""}`);
  await ctx.close();
}
await browser.close();
if (fails.length) {
  console.log(`\n${fails.length} check(s) failed`);
  process.exit(1);
}
console.log("\nAll checks passed");
