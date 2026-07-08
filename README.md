# social-autopilot

Autonomous, zero-touch social media publishing. It generates post copy (via your local Ollama) and **auto-publishes** to LinkedIn, X/Twitter, Facebook, and Instagram through their official APIs. Runs on a cron schedule so once it's set up, you never touch it again.

Built in the same spirit as your other projects: Node ESM, `llmHub` for AI routing, local-first, **dry-run safe by default**.

---

## The one-time wall (read this)

No tool on earth can post to *your* social accounts without *you* authorizing it once. That's platform security, not a limitation of this repo. So the deal is:

1. **Once:** grab an API token from each platform's developer portal, paste into `.env`.
2. **Forever after:** a cron job posts automatically. Zero copy-paste, zero clicks.

Exactly like how your AI Video Factory already auto-uploads to YouTube.

---

## Quick start

```bash
git clone https://github.com/abdulbasit742/social-autopilot.git
cd social-autopilot
npm install
cp .env.example .env      # then fill in what you have
npm run doctor            # checks which platforms are ready
npm run dry-run           # generates + logs posts, publishes NOTHING
```

When a platform shows green in `doctor` and dry-run output looks good, set `DRY_RUN=false` and `ENABLED_PLATFORMS=linkedin` (add more as you connect them), then:

```bash
npm start                 # generate + publish the next queued item
```

---

## Zero-touch scheduling

**Linux / macOS (cron):** post every day at 9am
```
0 9 * * * cd /path/to/social-autopilot && /usr/bin/node src/index.js >> run.log 2>&1
```

**Windows (Task Scheduler):** create a Basic Task, daily 9:00am, action = `node`, arguments = `src\index.js`, start-in = repo folder. (Same pattern as your 2AM Video Factory task.)

---

## How it works

```
content/queue.json  ->  llmHub (optional polish)  ->  platform adapters  ->  published
     (what to post)        (local Ollama)            (LinkedIn/X/FB/IG API)
```

- Drop ideas into `content/queue.json` (see `queue.example.json`).
- Each run picks the next unposted item, optionally lets the LLM tailor it per platform, publishes to every enabled platform, then marks it posted.
- Everything is logged. Failures on one platform never block the others.

## Adding content without touching code

The queue is just JSON. You (or an agent / another script / a webhook) can append items. That's the hook for wiring this to ClickUp later so your Launch agent writes straight into the queue.

## Safety

- `DRY_RUN=true` by default — nothing publishes until you flip it.
- Per-platform enable flags — turn on one channel at a time.
- Secrets only live in `.env` (gitignored). Never commit tokens.

MIT.
