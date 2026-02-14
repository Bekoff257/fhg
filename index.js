import dotenv from 'dotenv';
import { Telegraf } from 'telegraf';
import { registerAdminCommands } from './bot/commands/adminCommands.js';
import { registerCoreCommands } from './bot/commands/coreCommands.js';
import { registerAutoTroll } from './bot/events/autoTroll.js';
import { loadDb, saveDb } from './bot/utils/storageManager.js';

dotenv.config();

const token = process.env.BOT_TOKEN;
if (!token) {
  throw new Error('Missing BOT_TOKEN in environment.');
}

const bot = new Telegraf(token, {
  handlerTimeout: 9_000
});

const state = {
  db: await loadDb()
};

let saveTimer;
function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveDb(state.db).catch((error) => console.error('Failed saving DB:', error));
  }, 250);
}

registerCoreCommands(bot, state);
registerAdminCommands(bot, state);
registerAutoTroll(bot, state);

bot.use(async (ctx, next) => {
  await next();
  scheduleSave();
});

bot.catch((error, ctx) => {
  console.error('Bot runtime error', {
    updateType: ctx.updateType,
    message: error.message
  });

  if (ctx.chat) {
    return ctx.reply('Chaos engine stuttered. Try again in a moment.');
  }

  return null;
});

await bot.launch();
console.log('Chaos Bot online.');

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, async () => {
    console.log(`Received ${signal}. Shutting down...`);
    await saveDb(state.db);
    bot.stop(signal);
    process.exit(0);
  });
}
