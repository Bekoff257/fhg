# Chaos Bot (Telegraf)

A high-energy Telegram prank bot with ruthless gaming-lobby vibes: competitive, sarcastic, dramatic, and chaotic (without explicit sexual content, hate speech, or real threats).

## Features

- Savage command suite with randomized responses.
- Modular Node.js structure (`/bot/commands`, `/bot/events`, `/bot/utils`, `/bot/storage`).
- Cooldown protection (5s per user).
- Target anti-spam guard.
- Opt-out shield (`/optout`).
- Leaderboard tracking for `/battle`, successful `/skillcheck`, and `/legend`.
- Admin controls:
  - `/prankmode` toggle auto-trolling.
  - `/silence` pause bot responses for 10 minutes.
  - `/chaos` increase auto-reply frequency.
  - `/peace` reduce auto-reply frequency.
- JSON persistence.
- Error handling + graceful shutdown.

## Commands

### Core
- `/fuck name1 name2`
- `/humble name`
- `/expose name`
- `/carry name1 name2`
- `/skillcheck name` (70% fail / 30% pass)
- `/battle name1 name2` (random winner)
- `/ratio name`
- `/ghost name`
- `/npc name`
- `/legend name`
- `/leaderboard`
- `/help`
- `/optout`

### Admin
- `/prankmode`
- `/silence`
- `/chaos [0.05-0.9]`
- `/peace`

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Configure env**
   ```bash
   cp .env.example .env
   ```
   Fill in `BOT_TOKEN` and optional `ADMIN_IDS`.
3. **Run bot**
   ```bash
   npm start
   ```

## Development

```bash
npm run dev
```

## Deployment Guide

### Railway
1. Push this repo to GitHub.
2. Create new project on Railway from GitHub.
3. Set environment variables:
   - `BOT_TOKEN`
   - `ADMIN_IDS` (optional)
4. Start command:
   ```bash
   npm start
   ```
5. Railway detects Node app automatically.

### Render
1. Create a **Web Service** or **Background Worker** from repo.
2. Runtime: Node.
3. Build command:
   ```bash
   npm install
   ```
4. Start command:
   ```bash
   npm start
   ```
5. Add env vars (`BOT_TOKEN`, `ADMIN_IDS`).

## Scalability Tips

- Move JSON storage to Redis/Postgres for multi-instance consistency.
- Use a queue (BullMQ/RabbitMQ) for high throughput events.
- Add command rate limiting at chat + global level.
- Persist cooldowns and anti-spam locks in shared cache.
- Add observability (structured logs, metrics, alerts).
- Split command handlers into feature-specific modules if command count grows.

## Safety Notes

- This bot intentionally uses sharp, sarcastic banter but avoids hate speech and direct threats.
- You should still moderate group usage and configure admins responsibly.
