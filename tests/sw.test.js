import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";

test("service worker caches every app file and all listed files exist", () => {
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  assert.match(sw, /const VERSION = "v\d+";/);
  const listed = [...sw.matchAll(/^\s+"([^"]+)",$/gm)].map((m) => m[1]);
  const js = readdirSync(new URL("../js", import.meta.url)).map((f) => `js/${f}`);
  for (const f of [...js, "index.html", "css/app.css", "manifest.webmanifest"]) assert.ok(listed.includes(f), `${f} missing in sw.js`);
  for (const f of listed.filter((f) => f !== "./")) assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), `${f} does not exist`);
});
