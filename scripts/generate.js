// Generate/polish post copy for the next queue item without publishing.
import { config } from '../src/config.js';
import { tailor } from '../src/llmHub.js';
import { nextUnposted } from '../src/queue.js';
import { platforms } from '../src/platforms/index.js';

const item = await nextUnposted();
if (!item) {
  console.log('Queue empty.');
  process.exit(0);
}
const base = `${item.base}${item.hashtags?.length ? '\n\n' + item.hashtags.map((h) => `#${h}`).join(' ') : ''}`;
console.log(`Generating copy for: ${item.id} (${item.project})\n`);
for (const name of config.enabledPlatforms.length ? config.enabledPlatforms : Object.keys(platforms)) {
  const p = platforms[name];
  if (!p) continue;
  const text = await tailor(base, name, p.limit);
  console.log(`===== ${name} (${text.length} chars) =====\n${text}\n`);
}
