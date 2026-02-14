const userCooldowns = new Map();
const COOLDOWN_MS = 5000;
const TARGET_HIT_WINDOW_MS = 20000;

export function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export function chance(probability) {
  return Math.random() < probability;
}

export function titleCase(input = '') {
  if (!input.trim()) return 'Unknown';
  return input
    .trim()
    .split(/\s+/)
    .map((part) => part[0]?.toUpperCase() + part.slice(1))
    .join(' ');
}

export function parseCommandArgs(text = '') {
  return text
    .trim()
    .split(/\s+/)
    .slice(1)
    .map((token) => token.trim())
    .filter(Boolean);
}

export function checkUserCooldown(userId) {
  const now = Date.now();
  const expires = userCooldowns.get(userId) || 0;

  if (now < expires) {
    const waitSeconds = Math.ceil((expires - now) / 1000);
    return { blocked: true, waitSeconds };
  }

  userCooldowns.set(userId, now + COOLDOWN_MS);
  return { blocked: false, waitSeconds: 0 };
}

export function isTargetSpamProtected(db, targetName) {
  const normalized = targetName.toLowerCase();
  const now = Date.now();
  const lastHit = db.lastTargetHits[normalized] || 0;
  return now - lastHit < TARGET_HIT_WINDOW_MS;
}

export function markTargetHit(db, targetName) {
  db.lastTargetHits[targetName.toLowerCase()] = Date.now();
}

export function addScore(db, name, amount = 1) {
  const normalized = name.toLowerCase();

  if (!db.leaderboard[normalized]) {
    db.leaderboard[normalized] = {
      displayName: name,
      score: 0
    };
  }

  db.leaderboard[normalized].score += amount;
  db.leaderboard[normalized].displayName = name;
}

export function formatLeaderboard(db) {
  const entries = Object.values(db.leaderboard)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  if (entries.length === 0) {
    return 'Leaderboard is empty. No heroics recorded yet.';
  }

  return entries
    .map((entry, index) => `${index + 1}. ${entry.displayName} — ${entry.score} pts`)
    .join('\n');
}
