import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

test("uses the standalone Next.js runtime", async () => {
  const packageJson = JSON.parse(await readFile(new URL("package.json", root), "utf8"));
  assert.equal(packageJson.scripts.dev, "next dev");
  assert.equal(packageJson.scripts.build, "next build --webpack");
  assert.ok(packageJson.dependencies.next);
  assert.equal(packageJson.dependencies.vinext, undefined);
  assert.equal(packageJson.devDependencies?.wrangler, undefined);
});

test("keeps incident content in structured local data", async () => {
  const events = await readFile(new URL("data/events.ts", root), "utf8");
  const page = await readFile(new URL("app/page.tsx", root), "utf8");
  assert.match(events, /export const events: IncidentEvent\[\]/);
  assert.equal((events.match(/id:"d[1-5]-/g) ?? []).length, 15);
  assert.match(page, /from "\.\.\/data\/events"/);
});
