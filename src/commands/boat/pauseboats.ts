import { ChatInputCommandInteraction, MessageFlags } from 'discord.js';
import { LastWeeklyRunTime } from '~/db/models/LastWeeklyRunTime';
import { CommandData, Roles } from '~/types';

const commandData: CommandData = {
  name: 'pauseboats',
  description: 'Pauses weekly boat updates',
  category: 'boats',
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
  const { boatsPaused, boatsPausedWeeks } = lastRun.dataValues;
  // Giving a number of weeks while already paused replaces the current duration
  if (boatsPaused && weeks === null) {
    await interaction.reply({
      content: `Boats are already paused${boatsPausedWeeks ? ` (weekly updates left to skip: ${boatsPausedWeeks})` : ''}.`,
      flags: MessageFlags.Ephemeral,
    });
    return;
  }
  await LastWeeklyRunTime.update(
    { boatsPaused: true, boatsPausedWeeks: weeks },
    { where: { id: lastRun.dataValues.id } }
  );
  await interaction.reply({
    content: `Boats have been paused${weeks ? ` for ${weeks} week${weeks === 1 ? '' : 's'}` : ''}.`,
  });
}

export { commandData, execute };
