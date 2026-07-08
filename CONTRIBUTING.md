# Contributing

Conventions (kept consistent with abdulbasit742's other repos):

- **Node ESM** (`"type": "module"`), Node >= 18, native `fetch`.
- **AI via `src/llmHub.js`** — provider-agnostic, local Ollama default, cloud fallback.
- **Dry-run safe**: any new publishing path must respect `DRY_RUN`.
- **Additive**: new platforms go in `src/platforms/<name>.js` and register in `src/platforms/index.js`. Each adapter exports `{ name, isConfigured(), publish(post) }`.
- Keep secrets in `.env` only. Update `.env.example` when adding config.
- Small, genuine, safe changes. One platform / concern per PR.
