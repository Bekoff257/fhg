import { addScore, formatLeaderboard, markTargetHit, parseCommandArgs, pickRandom, titleCase } from '../utils/helpers.js';
import { responseBank } from '../utils/responses.js';
import { ensureReadyForCommand, guardTarget } from '../utils/security.js';

function withTemplate(template, data) {
  return template
    .replaceAll('{name}', data.name || '')
    .replaceAll('{a}', data.a || '')
    .replaceAll('{b}', data.b || '');
}

export function registerCoreCommands(bot, state) {
  const duoCommand = (command, bank) => {
    bot.command(command, async (ctx) => {
      const db = state.db;
      const gate = ensureReadyForCommand(ctx, db);
      if (!gate.ok) return ctx.reply(gate.message);

      const args = parseCommandArgs(ctx.message.text);
      if (args.length < 2) {
        return ctx.reply(`Usage: /${command} <name1> <name2>`);
      }

      const a = titleCase(args[0]);
      const b = titleCase(args[1]);

      const protection = guardTarget(db, a);
      if (protection.blocked) return ctx.reply(protection.message);

      markTargetHit(db, a);
      const template = pickRandom(responseBank[bank]);
      return ctx.reply(withTemplate(template, { a, b }));
    });
  };

  const soloCommand = (command, bank) => {
    bot.command(command, async (ctx) => {
      const db = state.db;
      const gate = ensureReadyForCommand(ctx, db);
      if (!gate.ok) return ctx.reply(gate.message);

      const args = parseCommandArgs(ctx.message.text);
      if (args.length < 1) {
        return ctx.reply(`Usage: /${command} <name>`);
      }

      const name = titleCase(args[0]);
      const protection = guardTarget(db, name);
      if (protection.blocked) return ctx.reply(protection.message);

      markTargetHit(db, name);
      const template = pickRandom(responseBank[bank]);
      return ctx.reply(withTemplate(template, { name }));
    });
  };

  duoCommand('fuck', 'fuck');
  soloCommand('humble', 'humble');
  soloCommand('expose', 'expose');
  duoCommand('carry', 'carry');
  soloCommand('ratio', 'ratio');
  soloCommand('ghost', 'ghost');
  soloCommand('npc', 'npc');

  bot.command('legend', async (ctx) => {
    const db = state.db;
    const gate = ensureReadyForCommand(ctx, db);
    if (!gate.ok) return ctx.reply(gate.message);

    const args = parseCommandArgs(ctx.message.text);
    if (args.length < 1) return ctx.reply('Usage: /legend <name>');

    const name = titleCase(args[0]);
    const protection = guardTarget(db, name);
    if (protection.blocked) return ctx.reply(protection.message);

    markTargetHit(db, name);
    addScore(db, name, 1);

    const template = pickRandom(responseBank.legend);
    return ctx.reply(withTemplate(template, { name }));
  });

  bot.command('skillcheck', async (ctx) => {
    const db = state.db;
    const gate = ensureReadyForCommand(ctx, db);
    if (!gate.ok) return ctx.reply(gate.message);

    const args = parseCommandArgs(ctx.message.text);
    if (args.length < 1) return ctx.reply('Usage: /skillcheck <name>');

    const name = titleCase(args[0]);
    const protection = guardTarget(db, name);
    if (protection.blocked) return ctx.reply(protection.message);

    markTargetHit(db, name);

    const failed = Math.random() < 0.7;
    if (failed) {
      return ctx.reply(`${name} — ${pickRandom(responseBank.skillFail)}`);
    }

    addScore(db, name, 1);
    return ctx.reply(`${name} — ${pickRandom(responseBank.skillPass)}`);
  });

  bot.command('battle', async (ctx) => {
    const db = state.db;
    const gate = ensureReadyForCommand(ctx, db);
    if (!gate.ok) return ctx.reply(gate.message);

    const args = parseCommandArgs(ctx.message.text);
    if (args.length < 2) return ctx.reply('Usage: /battle <name1> <name2>');

    const name1 = titleCase(args[0]);
    const name2 = titleCase(args[1]);

    const protection = guardTarget(db, name1);
    if (protection.blocked) return ctx.reply(protection.message);

    markTargetHit(db, name1);

    const winner = Math.random() < 0.5 ? name1 : name2;
    const loser = winner === name1 ? name2 : name1;
    addScore(db, winner, 2);

    return ctx.reply(
      `⚔️ BATTLE START ⚔️\n${name1} vs ${name2}\n\n...calculating chaos...\n\n🏆 WINNER: ${winner}\n\n${loser} will remember this.`
    );
  });

  bot.command('leaderboard', async (ctx) => {
    const db = state.db;
    const board = formatLeaderboard(db);
    return ctx.reply(`🏁 Leaderboard (Top 10)\n${board}`);
  });

  bot.command('help', (ctx) =>
    ctx.reply(
      [
        'Welcome to Chaos Bot.',
        'Enter at your own risk.\n',
        'Core commands: /fuck /humble /expose /carry /skillcheck /battle /ratio /ghost /npc /legend',
        'Defense: /optout to activate your chaos shield.',
        'Scoreboard: /leaderboard',
        'Admins: /prankmode /silence /chaos /peace'
      ].join('\n')
    )
  );

  bot.command('optout', async (ctx) => {
    const db = state.db;
    const candidate = titleCase(
      ctx.from?.username ? `@${ctx.from.username}` : ctx.from?.first_name || `user${ctx.from?.id || ''}`
    );

    const normalized = candidate.toLowerCase();
    if (!db.optOutUsers.includes(normalized)) {
      db.optOutUsers.push(normalized);
    }

    return ctx.reply('Chaos shield enabled. Your name is now protected 🛡️');
  });
}
