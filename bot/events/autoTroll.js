import { chance, pickRandom } from '../utils/helpers.js';
import { responseBank } from '../utils/responses.js';
import { isIgnoredMessage, isSilenced } from '../utils/security.js';

const triggerWords = ['easy', 'bro', "i'm back", 'who?', 'light work'];

export function registerAutoTroll(bot, state) {
  bot.on('text', async (ctx, next) => {
    try {
      if (isIgnoredMessage(ctx)) return next();

      const db = state.db;
      if (!db.settings.prankMode || isSilenced(db)) return next();

      const text = (ctx.message.text || '').toLowerCase();
      const triggered = triggerWords.some((word) => text.includes(word));
      if (!triggered) return next();

      if (!chance(db.settings.autoReplyChance)) return next();

      await ctx.reply(pickRandom(responseBank.autoTroll));
      return next();
    } catch (error) {
      console.error('Auto troll failure:', error);
      return next();
    }
  });
}
