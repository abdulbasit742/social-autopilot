import { config } from './config.js';
import { log } from './logger.js';
import { selectPlatforms } from './platforms/index.js';
import { tailor } from './llmHub.js';
import { nextUnposted, markPosted } from './queue.js';

function assemble(base, hashtags = []) {
  const tags = hashtags.length ? '\n\n' + hashtags.map((h) => `#${h}`).join(' ') : '';
  return `${base}${tags}`;
}

export async function run() {
  log.info(`social-autopilot starting (DRY_RUN=${config.dryRun})`);

  const targets = selectPlatforms(config.enabledPlatforms);
  if (!targets.length) {
    log.warn('No platforms enabled. Set ENABLED_PLATFORMS in .env.');
    return;
  }

  const item = await nextUnposted();
  if (!item) {
    log.ok('Queue empty — nothing to post. Add items to content/queue.json.');
    return;
  }
  log.info(`Next item: ${item.id} (${item.project})`);

  const results = {};
  for (const p of targets) {
    try {
      if (!p.isConfigured()) {
        log.warn(`${p.name}: not configured, skipping (fill its keys in .env).`);
        results[p.name] = { skipped: 'not configured' };
        continue;
      }
      const text = await tailor(assemble(item.base, item.hashtags), p.name, p.limit);

      if (config.dryRun) {
        log.info(`--- [DRY RUN] ${p.name} (${text.length} chars) ---\n${text}\n`);
        results[p.name] = { dryRun: true };
        continue;
      }

      const res = await p.publish(text, item);
      log.ok(`${p.name}: published (${res.id})`);
      results[p.name] = { id: res.id };
    } catch (e) {
      log.error(`${p.name}: ${e.message}`);
      results[p.name] = { error: e.message };
    }
  }

  const anyLive = Object.values(results).some((r) => r.id);
  if (anyLive && !config.dryRun) await markPosted(item.id, results);

  log.info('Done.');
  return results;
}

run().catch((e) => {
  log.error('fatal:', e);
  process.exit(1);
});
