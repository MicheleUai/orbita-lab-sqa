import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../public/', import.meta.url);
test('all runtime resources are local and reference existing files', async () => {
  for (const file of await readdir(root)) {
    if (!/\.(html|js|css)$/.test(file)) continue;
    const source = await readFile(new URL(file, root), 'utf8');
    assert.doesNotMatch(
      source,
      /https?:\/\/|(?:src|href)\s*=\s*["']\/\//i,
      file,
    );
    const refs =
      /(?:href|src)=["']([^"']+)["']|url\(["']?([^)'"\s]+)|from\s+["']([^"']+)["']/g;
    for (const match of source.matchAll(refs)) {
      const ref = match[1] ?? match[2] ?? match[3];
      if (ref.startsWith('#')) continue;
      const url = new URL(ref, new URL(file, root));
      assert.ok(
        url.href.startsWith(root.href),
        `${file}: resource escapes public/`,
      );
      url.search = '';
      url.hash = '';
      assert.ok((await stat(url)).isFile(), `${file}: missing resource`);
    }
  }
});
test('every HTML page forbids connections, frames and native form transmission', async () => {
  for (const file of (await readdir(root)).filter((name) =>
    name.endsWith('.html'),
  )) {
    const html = await readFile(new URL(file, root), 'utf8');
    for (const directive of [
      "connect-src 'none'",
      "form-action 'none'",
      "frame-src 'none'",
      "object-src 'none'",
    ])
      assert.ok(html.includes(directive), file + directive);
    assert.doesNotMatch(html, /<iframe|<object|<embed|\son\w+\s*=/i);
    assert.match(html, /<html lang="pt-BR">/);
  }
});
test('runtime has no network clients, persistent stores or service workers', async () => {
  for (const file of (await readdir(root)).filter((name) =>
    name.endsWith('.js'),
  )) {
    const source = await readFile(new URL(file, root), 'utf8');
    assert.doesNotMatch(
      source,
      /\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|localStorage|sessionStorage|indexedDB|serviceWorker|document\.cookie/,
    );
  }
});
