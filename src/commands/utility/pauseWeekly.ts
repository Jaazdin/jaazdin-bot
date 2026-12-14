import { ChatInputCommandInteraction, MessageFlags } from 'discord.js';
import { LastWeeklyRunTime } from '~/db/models/LastWeeklyRunTime';
import { CommandData, Roles } from '~/types';

const commandData: CommandData = {
  name: 'pauseweekly',
  description: 'Pauses weekly tasks',
  category: 'utility',
  requiredRole: Roles.GM,
  options: [
    {
      name: 'weeks',
      type: 'integer',
      description: 'Number of weekly updates to skip (leave blank to pause until unpaused)',
      minValue: 1,
      maxValue: 52,
    },
  ],
};

async function execute(interaction: ChatInputCommandInteraction) {
  const lastRun = await LastWeeklyRunTime.findOne();
  if (!lastRun) {
    await interaction.reply({
      content: 'No weekly tasks have been scheduled yet.',
      flags: MessageFlags.Ephemeral,
    });
    throw new Error('LastWeeklyRunTime record not found.');
  }
  const weeks = interaction.options.getInteger('weeks');
  const { paused, pausedWeeks } = lastRun.dataValues;
  // Giving a number of weeks while already paused replaces the current duration
  if (paused && weeks === null) {
    await interaction.reply({
      content: `Weekly tasks are already paused${pausedWeeks ? ` (weekly updates left to skip: ${pausedWeeks})` : ''}.`,
      flags: MessageFlags.Ephemeral,
    });
    return;
  }
  await LastWeeklyRunTime.update({ paused: true, pausedWeeks: weeks }, { where: { id: lastRun.dataValues.id } });
  await interaction.reply({
    content: `Weekly tasks have been paused${weeks ? ` for ${weeks} week${weeks === 1 ? '' : 's'}` : ''}.`,
  });
}

export { commandData, execute };
