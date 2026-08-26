import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const directory = fileURLToPath(new URL("./", import.meta.url));
const [html, app, logic, css] = await Promise.all(
  ["index.html", "app.js", "logic.js", "styles.css"].map((file) =>
    readFile(`${directory}${file}`, "utf8"),
  ),
);
const source = [html, app, logic, css].join("\n");

test("許可したnote記事以外の外部ホストや送信APIを参照しない", () => {
  const externalUrls = [...html.matchAll(/href="(https?:\/\/[^\"]+)"/gi)].map(
    (match) => match[1],
  );
  assert.deepEqual(externalUrls, [
    "https://note.com/horizon_it00/n/n660e4248ea48",
    "https://note.com/horizon_it00/n/n9f97ddb41d5f",
    "https://note.com/horizon_it00/n/ncbd77e6e8491",
  ]);
  assert.equal((html.match(/rel="noopener noreferrer"/g) ?? []).length, 3);
  assert.doesNotMatch(source, /\bfetch\s*\(/);
  assert.doesNotMatch(source, /XMLHttpRequest|sendBeacon|WebSocket/);
  assert.doesNotMatch(html, /<form[^>]+action\s*=/i);
  assert.doesNotMatch(html, /<(?:script|link)[^>]+(?:src|href)=["']\/\//i);
});

test("診断に必要な4入力と結果通知領域を持つ", () => {
  assert.match(html, /<form id="diagnosis-form"/);
  for (const name of ["frequency", "minutes", "reversibility", "confidentiality"]) {
    assert.match(html, new RegExp(`name="${name}"`));
  }
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /type="submit"/);
});

test("キーボードフォーカスとモーション軽減のスタイルがある", () => {
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(html, /tabindex="-1"/);
});
