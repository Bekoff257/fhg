import fs from 'node:fs/promises';
import path from 'node:path';

const DB_PATH = path.resolve('bot/storage/db.json');

const defaultDb = {
  settings: {
    prankMode: false,
    autoReplyChance: 0.1,
    silencedUntil: 0
  },
  optOutUsers: [],
  leaderboard: {},
  lastTargetHits: {}
};

export async function loadDb() {
  try {
    const raw = await fs.readFile(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw);

    return {
      ...defaultDb,
      ...parsed,
      settings: {
        ...defaultDb.settings,
        ...(parsed.settings || {})
      },
      optOutUsers: Array.isArray(parsed.optOutUsers) ? parsed.optOutUsers : [],
      leaderboard: parsed.leaderboard || {},
      lastTargetHits: parsed.lastTargetHits || {}
    };
  } catch (error) {
    if (error.code === 'ENOENT') {
      await saveDb(defaultDb);
      return structuredClone(defaultDb);
    }

    console.error('Failed to load DB:', error);
    return structuredClone(defaultDb);
  }
}

export async function saveDb(data) {
  const payload = JSON.stringify(data, null, 2);
  await fs.writeFile(DB_PATH, payload, 'utf8');
}
