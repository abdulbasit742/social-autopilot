import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { log } from './logger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const QUEUE = path.join(ROOT, 'content', 'queue.json');
const EXAMPLE = path.join(ROOT, 'content', 'queue.example.json');

async function loadRaw() {
  const file = existsSync(QUEUE) ? QUEUE : EXAMPLE;
  if (file === EXAMPLE) log.warn('content/queue.json not found — using queue.example.json');
  const txt = await readFile(file, 'utf8');
  return { file, items: JSON.parse(txt) };
}

export async function nextUnposted() {
  const { items } = await loadRaw();
  return items.find((i) => !i.posted) || null;
}

export async function markPosted(id, results) {
  if (!existsSync(QUEUE)) {
    log.warn('queue.json missing — not persisting posted state (running off example).');
    return;
  }
  const items = JSON.parse(await readFile(QUEUE, 'utf8'));
  const item = items.find((i) => i.id === id);
  if (item) {
    item.posted = true;
    item.postedAt = new Date().toISOString();
    item.results = results;
  }
  await writeFile(QUEUE, JSON.stringify(items, null, 2));
  await mkdir(path.join(ROOT, 'content', 'posted'), { recursive: true }).catch(() => {});
}
