import { App } from "@slack/bolt";
import { config } from "dotenv";

config();

const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
});

(async () => {
  // 1. Say "Hark @user" with button when someone joins
  app.event('member_joined_channel', async ({ event, say }) => {
    if (event.channel === process.env.CHANNEL_ID) {
      await say({
        text: `Hark <@${event.user}>`,
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `Hark <@${event.user}>`,
            },
            accessory: {
              type: 'button',
              text: {
                type: 'plain_text',
                text: 'Say Hark',
              },
              action_id: 'say_hark_button',
            },
          },
        ],
      });
    }
  });

  // 2. Respond to "hello @herald" with "Hark"
  app.message(/hello/i, async ({ message, context, say }) => {
    if ('text' in message && message.text) {
      const text = message.text.toLowerCase();
      const mentionedBot =
        (context.botUserId && message.text.includes(`<@${context.botUserId}>`)) ||
        text.includes('@herald');

      if (mentionedBot) {
        await say('Hark');
      }
    }
  });

  // 3. Slash command: /hark
  app.command('/hark', async ({ ack, say }) => {
    await ack();

    await say({
      text: 'Hark',
      blocks: [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: 'Hark',
          },
          accessory: {
            type: 'button',
            text: {
              type: 'plain_text',
              text: 'Say Hark',
            },
            action_id: 'say_hark_button',
          },
        },
      ],
    });
  });

  // 4. Button click handler
  app.action('say_hark_button', async ({ ack, say }) => {
    await ack();
    await say('Hark');
  });

  await app.start(process.env.PORT || 3000);

  app.logger.info('Your Slack bot is running!');
})();
