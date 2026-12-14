import { ChatInputCommandInteraction, MessageFlags } from 'discord.js';
import { LastWeeklyRunTime } from '~/db/models/LastWeeklyRunTime';
import { CommandData, Roles } from '~/types';

const commandData: CommandData = {
  name: 'unpauseboats',
  description: 'Unpauses weekly boat updates',
  category: 'boats',
  requiredRole: Roles.GM,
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
  if (!lastRun.dataValues.boatsPaused) {
    await interaction.reply({
      content: 'Boats are not paused.',
      flags: MessageFlags.Ephemeral,
    });
    return;
  }
  await LastWeeklyRunTime.update(
    { boatsPaused: false, boatsPausedWeeks: null },
    { where: { id: lastRun.dataValues.id } }
  );
  await interaction.reply({
    content: 'Boats have been unpaused.',
  });
}

export { commandData, execute };
