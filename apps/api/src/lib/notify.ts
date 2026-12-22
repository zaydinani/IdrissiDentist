import { Resend } from "resend";
import { env } from "../env";
import { logger } from "./logger";

/**
 * Outgoing messages. Email goes through Resend when RESEND_API_KEY is set, otherwise it is
 * printed to the console (the demo needs no keys). Automatic WhatsApp sending sits behind the
 * same Notifier interface; only a console implementation exists today (the WhatsApp Business
 * API is listed as LATER in docs/finalBE.md). Staff send WhatsApp messages themselves through
 * pre-filled wa.me links in the dashboard.
 */
export interface OutgoingMessage {
  to: string;
  subject?: string;
  text: string;
}

export interface Notifier {
  channel: "email" | "whatsapp";
  send(message: OutgoingMessage): Promise<void>;
}

export const consoleNotifier = (channel: Notifier["channel"]): Notifier => ({
  channel,
  async send(message) {
    // Development and the demo read the text here (invite links); production never logs it.
    const text = env().NODE_ENV === "production" ? "(text not logged)" : message.text;
    logger().info(
      { channel, to: maskRecipient(message.to), subject: message.subject },
      `[${channel}] ${text}`,
    );
  },
});

function maskRecipient(to: string): string {
  return to.length <= 4 ? "****" : `${to.slice(0, 3)}…${to.slice(-2)}`;
}

let emailNotifier: Notifier | undefined;
export function email(): Notifier {
  if (emailNotifier) return emailNotifier;
  const key = env().RESEND_API_KEY;
  if (!key) {
    emailNotifier = consoleNotifier("email");
    return emailNotifier;
  }
  const resend = new Resend(key);
  emailNotifier = {
    channel: "email",
    async send(message) {
      const { error } = await resend.emails.send({
        from: env().MAIL_FROM,
        to: message.to,
        subject: message.subject ?? "",
        text: message.text,
      });
      if (error) throw new Error(`Email not sent: ${error.message}`);
    },
  };
  return emailNotifier;
}

export const whatsapp = (): Notifier => consoleNotifier("whatsapp");

/** Tests capture what would be sent. */
export function setEmailNotifier(n: Notifier | undefined): void {
  emailNotifier = n;
}
