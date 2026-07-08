import { config } from '../src/config.js';
import { platforms } from '../src/platforms/index.js';

console.log('social-autopilot doctor\n');
console.log(`DRY_RUN            : ${config.dryRun}`);
console.log(`ENABLED_PLATFORMS  : ${config.enabledPlatforms.join(', ') || '(none)'}`);
console.log(`LLM provider       : ${config.llm.provider}`);
console.log('');
console.log('Platform readiness:');
for (const [name, p] of Object.entries(platforms)) {
  const enabled = config.enabledPlatforms.includes(name);
  const ready = p.isConfigured();
  const mark = ready ? 'OK ' : '-- ';
  console.log(`  ${mark} ${name.padEnd(10)} configured=${ready}  enabled=${enabled}`);
}
console.log('\nTip: a platform publishes only when configured=true AND enabled=true AND DRY_RUN=false.');
