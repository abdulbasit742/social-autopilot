import { config } from './config.js';
import { log } from './logger.js';

// Minimal provider-agnostic hub. Local Ollama by default (cost = zero, private).
// Falls back gracefully to the raw text if no provider is reachable, so the
// pipeline never breaks just because the LLM is down.

async function viaOllama(prompt) {
  const url = `${config.llm.ollamaBaseUrl}/api/generate`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: config.llm.ollamaModel, prompt, stream: false }),
  });
  if (!res.ok) throw new Error(`ollama ${res.status}`);
  const data = await res.json();
  return (data.response || '').trim();
}

async function viaOpenAI(prompt) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.llm.openaiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  if (!res.ok) throw new Error(`openai ${res.status}`);
  const data = await res.json();
  return (data.choices?.[0]?.message?.content || '').trim();
}

export async function complete(prompt) {
  try {
    if (config.llm.provider === 'openai' && config.llm.openaiKey) return await viaOpenAI(prompt);
    return await viaOllama(prompt);
  } catch (e) {
    log.warn('llmHub fallback (no LLM reachable):', e.message);
    return null; // caller falls back to raw content
  }
}

// Tailor a base message for a specific platform. Returns raw base text on failure.
export async function tailor(base, platform, limit) {
  const prompt = `Rewrite this as a single ${platform} post. Keep the core message and any link. ` +
    `Punchy hook first, then value, then the link. Max ${limit} characters. ` +
    `No preamble, output only the post text.\n\n---\n${base}`;
  const out = await complete(prompt);
  if (!out) return base;
  return out.length > limit ? out.slice(0, limit) : out;
}
