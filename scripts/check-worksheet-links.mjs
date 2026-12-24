// Run against a local production build with "node scripts/check-worksheet-links.mjs [port]".
// Only request local assets. Test the server-rendered UI, excluding Next.js hydration data.
import assert from "node:assert/strict";

const origin = new URL(`http://localhost:${Number(process.argv[2] ?? 3000)}`);
const locales = ["en", "fr", "es", "it", "de", "nl", "pt"];
const drawings = [
  "6-Advanced-Mountain-Landscape-Connect-the-Dots-Design-for-Adults-Over-100-dots",
  "7-Extreme-Difficulty-Mandala-Connect-the-Dots-Design-for-Adults-Over-200-dots",
];
const checked = new Set();

async function local(path) {
  const url = new URL(path, origin);
  assert.equal(url.origin, origin.origin);
  const result = await fetch(url, { redirect: "manual", headers: { "accept-language": "en" } });
  assert.equal(result.status, 200, path);
  return result;
}

async function page(path) {
  const source = await (await local(path)).text();
  return source.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
}

async function checkAsset(path, type) {
  assert.ok(path, `Expected a ${type} link`);
  if (checked.has(path)) return;
  const response = await local(path);
  assert.ok(response.headers.get("content-type")?.startsWith(type), path);
  const bytes = new Uint8Array(await response.arrayBuffer());
  assert.ok(bytes.length > 512, path);
  if (type === "application/pdf") assert.equal(new TextDecoder().decode(bytes.slice(0, 5)), "%PDF-", path);
  checked.add(path);
}

async function checkGallery(path) {
  const source = await page(path);
  const cards = [...source.matchAll(/<article\b[^>]*data-numbered-sheet="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)];
  assert.ok(cards.length > 0, path);
  if (path.startsWith("/fr/")) {
    assert.equal(cards.length, 5);
    assert.doesNotMatch(source, /(?:hard-dragon-flight|hard-eagle-soaring|hard-pirate-ship|extreme-detailed-mandala|extreme-phoenix-rising)-connect-the-dots/);
  }
  for (const [, id, body] of cards) {
    const target = body.match(/<a\b[^>]*\bhref="([^"]+)"/)?.[1];
    assert.ok(target, id);
    const url = new URL(target, origin);
    if (url.hash) {
      assert.equal(url.pathname, path);
      assert.equal(url.hash, "#" + id);
      assert.equal(source.split(` id="${id}"`).length, 2, id);
    } else if (!checked.has(target)) {
      await (await local(target)).arrayBuffer();
      checked.add(target);
    }
    await checkAsset(body.match(/<img\b[^>]*\bsrc="([^"]+)"/)?.[1], "image/");
    const files = [...body.matchAll(/<a\b[^>]*\bhref="([^"]+\.pdf)"/g)].map(m => m[1]);
    assert.equal(files.length, 2, id);
    assert.notEqual(files[0], files[1], id);
    for (const file of files) await checkAsset(file, "application/pdf");
  }
}

for (const language of locales) {
  const prefix = language === "en" ? "" : "/" + language;
  await checkGallery(prefix + "/printable-connect-the-dots/");
  for (const id of drawings) {
    const path = `${prefix}/printables/${id}/`;
    const source = await page(path);
    const main = source.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
    assert.ok(main?.includes(id + ".avif"), path);
    assert.ok(!source.includes(id + "-solution.avif"), path);
    assert.doesNotMatch(source, /(?:100|200)\s*[-–]\s*(?:200|300)\s*dots/i);
    assert.match(main, /PDF A4/);
    assert.doesNotMatch(main, /\bPNG\b/i);
  }
}
await checkGallery("/dot-to-dot-printable/");
console.log("Worksheet links and line art passed in all supported locales.");
