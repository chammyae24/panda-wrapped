// Packages the built extension (dist/) into store-ready zips:
//   release/panda-wrapped-<v>-chrome.zip   → Chrome Web Store, Edge Add-ons, "Load unpacked"
//   release/panda-wrapped-<v>-firefox.zip  → addons.mozilla.org (AMO)
//   release/panda-wrapped-<v>-source.zip   → AMO "source code" upload (required for bundled code)
// Usage: npm run package  (runs the build first)
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const repo = resolve(root, "../..");
const dist = resolve(root, "dist");
const out = resolve(root, "release");
const ffDir = resolve(out, "firefox");

// Must stay stable forever once published on AMO — it identifies the add-on.
const GECKO_ID = "panda-wrapped@chammyae24";

if (!existsSync(resolve(dist, "manifest.json"))) throw new Error("dist/ missing — run the build first");

const { version } = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"));
const manifest = JSON.parse(readFileSync(resolve(dist, "manifest.json"), "utf8"));
manifest.version = version;
writeFileSync(resolve(dist, "manifest.json"), JSON.stringify(manifest, null, 2));

rmSync(out, { recursive: true, force: true });
mkdirSync(out);

// Firefox: no MV3 service workers — use an event page (background.scripts) instead.
cpSync(dist, ffDir, { recursive: true });
const ff = structuredClone(manifest);
ff.background = { scripts: ["background.js"] };
ff.browser_specific_settings = {
  gecko: {
    id: GECKO_ID,
    strict_min_version: "140.0",
    // Nothing is sent to the developer or third parties; data stays on-device.
    data_collection_permissions: { required: ["none"] },
  },
  gecko_android: { strict_min_version: "142.0" },
};
writeFileSync(resolve(ffDir, "manifest.json"), JSON.stringify(ff, null, 2));

const zip = (cwd, file, files = ["."]) =>
  execFileSync("zip", ["-qr", "-X", resolve(out, file), ...files], { cwd, stdio: "inherit" });

const base = `panda-wrapped-${version}`;
zip(dist, `${base}-chrome.zip`);
zip(ffDir, `${base}-firefox.zip`);

// Source bundle for AMO reviewers: tracked + new files, minus ignored ones (node_modules, dist, *.local.json…).
const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard"], { cwd: repo, encoding: "utf8" })
  .split("\n")
  .filter((f) => f && existsSync(resolve(repo, f)) && !f.startsWith("apps/site/"));
zip(repo, `${base}-source.zip`, files);

console.log(`\nPackaged v${version} → ${out}`);
for (const f of ["chrome", "firefox", "source"]) console.log(`  ${base}-${f}.zip`);
console.log(`  firefox/  (unzipped — use for about:debugging "Load Temporary Add-on")`);
