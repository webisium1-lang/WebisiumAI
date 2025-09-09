import { type ChatPostMessageArguments, WebClient } from "@slack/web-api"

// Use
if (!process.env.SLACK_BOT_TOKEN) {
  console.log("SLACK_BOT_TOKEN environment variable not set - Slack service disabled");
}

if (!process.env.SLACK_CHANNEL_ID) {
  console.log("SLACK_CHANNEL_ID environment variable not set - using default channel");
}

const slack = process.env.SLACK_BOT_TOKEN ? new WebClient(process.env.SLACK_BOT_TOKEN) : null;

/**
 * Sends a structured message to a Slack channel using the Slack Web API
 * Prefer using Channel ID to Channel names because they don't change when the
 * channel is renamed.
 * @param message - Structured message to send
 * @returns Promise resolving to the sent message's timestamp
 */
async function sendSlackMessage(
  message: ChatPostMessageArguments
): Promise<string | undefined> {
  if (!slack) {
    console.log("Slack not configured - message not sent:", message.text);
    return undefined;
  }
  
  try {
    // Send the message
    const response = await slack.chat.postMessage(message);

    // Return the timestamp of the sent message
    return response.ts;
  } catch (error) {
    console.error('Error sending Slack message:', error);
    throw error;
  }
}

// Example usage
async function sendSlackMessageExampleUsage() {
  const channel = process.env.SLACK_CHANNEL_ID;

  // Example of sending a simple text message
  await sendSlackMessage({
    channel,
    text: 'Hello, Slack!'
  });

  // Example of sending a more structured message with blocks
  await sendSlackMessage({
    channel: '#team-updates',
    blocks: [
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: '*Team Update* :rocket:'
        }
      },
      {
        type: 'section',
        text: {
          type: 'plain_text',
          text: 'Our latest project is making great progress!'
        }
      }
    ]
  });
}


/**
 * Reads the history of a channel
 * @param channel_id - Channel ID to read message history from
 * @returns Promise resolving to the messages
 */
async function readSlackHistory(
  channel_id: string,
  messageLimit: number = 100,
): Promise<any> {
  if (!slack) {
    console.log("Slack not configured - cannot read history");
    return { messages: [] };
  }
  
  try {
    // Get messages
    return await slack.conversations.history({
      channel: channel_id,
      limit: messageLimit,
    });
  } catch (error) {
    console.error('Error reading Slack history:', error);
    throw error;
  }
}

// Service Slack pour Webisium
export class SlackService {
    private slack: WebClient | null;
    private defaultChannel: string;
    
    constructor() {
        this.slack = process.env.SLACK_BOT_TOKEN ? new WebClient(process.env.SLACK_BOT_TOKEN) : null;
        this.defaultChannel = process.env.SLACK_CHANNEL_ID || '#general';
    }
    
    async isAvailable(): Promise<boolean> {
        return !!this.slack && !!process.env.SLACK_BOT_TOKEN;
    }
    
    async sendSystemAlert(message: string, level: 'info' | 'warning' | 'error' = 'info'): Promise<void> {
        if (!this.slack) {
            console.log(`[${level.toUpperCase()}] ${message}`);
            return;
        }
        
        const emoji = {
            info: ':information_source:',
            warning: ':warning:',
            error: ':x:'
        };
        
        try {
            await sendSlackMessage({
                channel: this.defaultChannel,
                text: `${emoji[level]} *Webisium System Alert*\n${message}`,
            });
        } catch (error) {
            console.error('Failed to send Slack alert:', error);
        }
    }
    
    async notifyNewUser(userEmail: string, plan: string): Promise<void> {
        const message = `:tada: **Nouvel utilisateur Webisium !**
:email: Email: ${userEmail}
:package: Plan: ${plan}
:calendar: Date: ${new Date().toLocaleString('fr-FR')}`;
        
        await this.sendSystemAlert(message, 'info');
    }
    
    async notifyPayment(amount: number, plan: string, userEmail: string): Promise<void> {
        const message = `:moneybag: **Nouveau paiement Webisium !**
:euro: Montant: ${amount}€
:package: Plan: ${plan}
:email: Utilisateur: ${userEmail}
:calendar: Date: ${new Date().toLocaleString('fr-FR')}`;
        
        await this.sendSystemAlert(message, 'info');
    }
    
    async notifyError(error: string, context?: string): Promise<void> {
        const message = `:rotating_light: **Erreur système Webisium**
:bug: Erreur: ${error}
${context ? `:memo: Contexte: ${context}` : ''}
:calendar: Date: ${new Date().toLocaleString('fr-FR')}`;
        
        await this.sendSystemAlert(message, 'error');
    }
    
    async notifyPerformanceIssue(metric: string, value: number, threshold: number): Promise<void> {
        const message = `:chart_with_downwards_trend: **Alerte Performance Webisium**
:bar_chart: Métrique: ${metric}
:point_right: Valeur: ${value}
:exclamation: Seuil: ${threshold}
:calendar: Date: ${new Date().toLocaleString('fr-FR')}`;
        
        await this.sendSystemAlert(message, 'warning');
    }
}

export { sendSlackMessage, readSlackHistory };
export const slackService = new SlackService();