import { parseCommandArgs } from '../utils/helpers.js';

function parseAdminIds() {
  const raw = process.env.ADMIN_IDS || '';
  return raw
    .split(',')
    .map((id) => Number(id.trim()))
    .filter((id) => Number.isInteger(id) && id > 0);
}

async function isAdmin(ctx) {
  const staticAdmins = parseAdminIds();
  if (ctx.from && staticAdmins.includes(ctx.from.id)) return true;

  if (!ctx.chat || !ctx.from) return false;

  try {
    const admins = await ctx.getChatAdministrators();
    return admins.some((admin) => admin.user.id === ctx.from.id);
  } catch {
    return false;
  }
}

export function registerAdminCommands(bot, state) {
  bot.command('prankmode', async (ctx) => {
    if (!(await isAdmin(ctx))) return ctx.reply('Admin only command.');

    state.db.settings.prankMode = !state.db.settings.prankMode;
    return ctx.reply(`Prank mode ${state.db.settings.prankMode ? 'ENABLED' : 'DISABLED'}.`);
  });

  bot.command('silence', async (ctx) => {
    if (!(await isAdmin(ctx))) return ctx.reply('Admin only command.');

    state.db.settings.silencedUntil = Date.now() + 10 * 60 * 1000;
    return ctx.reply('Silence protocol active for 10 minutes.');
  });

  bot.command('chaos', async (ctx) => {
    if (!(await isAdmin(ctx))) return ctx.reply('Admin only command.');

    const args = parseCommandArgs(ctx.message.text);
    const requested = Number(args[0]);
    const value = Number.isFinite(requested) && requested > 0 ? Math.min(requested, 0.9) : 0.35;

    state.db.settings.autoReplyChance = value;
    return ctx.reply(`Chaos frequency increased. Auto-reply chance is now ${Math.round(value * 100)}%.`);
  });

  bot.command('peace', async (ctx) => {
    if (!(await isAdmin(ctx))) return ctx.reply('Admin only command.');

    state.db.settings.autoReplyChance = 0.05;
    return ctx.reply('Peace mode active. Chaos replies reduced.');
  });
}
