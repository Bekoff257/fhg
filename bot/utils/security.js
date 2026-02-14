import { checkUserCooldown, isTargetSpamProtected } from './helpers.js';

export function isIgnoredMessage(ctx) {
  return Boolean(ctx.from?.is_bot);
}

export function isSilenced(db) {
  return Date.now() < db.settings.silencedUntil;
}

export function userOptedOut(db, targetName) {
  return db.optOutUsers.includes(targetName.toLowerCase());
}

export function ensureReadyForCommand(ctx, db) {
  if (!ctx.from) {
    return { ok: false, message: 'Cannot identify user.' };
  }

  const cooldown = checkUserCooldown(ctx.from.id);

  if (cooldown.blocked) {
    return {
      ok: false,
      message: `Cooldown active. Breathe for ${cooldown.waitSeconds}s before the next command.`
    };
  }

  if (isSilenced(db)) {
    return {
      ok: false,
      message: 'Chaos Bot is on silent mode right now. Try again later.'
    };
  }

  return { ok: true };
}

export function guardTarget(db, targetName) {
  if (userOptedOut(db, targetName) || isTargetSpamProtected(db, targetName)) {
    return {
      blocked: true,
      message: 'This user is protected by the chaos shield 🛡️'
    };
  }

  return { blocked: false, message: '' };
}
