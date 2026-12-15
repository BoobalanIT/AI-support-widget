import { APP_NAME } from '@ai-support-widget/shared';

export interface WidgetInitOptions {
  chatbotKey?: string;
}

export function init(options: WidgetInitOptions = {}): {
  initialized: boolean;
  app: string;
  chatbotKey?: string;
} {
  return {
    initialized: true,
    app: APP_NAME,
    chatbotKey: options.chatbotKey,
  };
}
