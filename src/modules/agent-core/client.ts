import type {
  AgentAppOrigin,
  AgentChatRequest,
  AgentChatResponse,
  AgentConversationSummary,
  AgentStoredMessage,
} from './types';

export interface AgentClientOptions {
  /** URL base da API unificada (ex.: "" no mesmo domínio ou "https://argus-edu.vercel.app" no mobile/spin-off). */
  baseUrl?: string;
  appOrigin: AgentAppOrigin;
  getAccessToken?: () => Promise<string | null> | string | null;
}

/**
 * Cliente HTTP tipado para consumo compartilhado por `Argus` Web, `Argus Mobile` (Expo) e `Argus Tutor`.
 */
export function createAgentClient(options: AgentClientOptions) {
  const cleanBaseUrl = (options.baseUrl || '').replace(/\/+$/, '');

  async function buildHeaders(): Promise<Record<string, string>> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Argus-App-Origin': options.appOrigin,
    };
    if (options.getAccessToken) {
      const token = await options.getAccessToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }
    return headers;
  }

  return {
    async sendMessage(payload: AgentChatRequest): Promise<AgentChatResponse> {
      const headers = await buildHeaders();
      const res = await fetch(`${cleanBaseUrl}/api/agent/chat`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          ...payload,
          appOrigin: payload.appOrigin || options.appOrigin,
        }),
      });
      return res.json() as Promise<AgentChatResponse>;
    },

    async listConversations(): Promise<{
      success: boolean;
      conversations: AgentConversationSummary[];
      mode?: string;
      error?: string;
    }> {
      const headers = await buildHeaders();
      const res = await fetch(`${cleanBaseUrl}/api/agent/conversations`, {
        method: 'GET',
        headers,
        cache: 'no-store',
      });
      return res.json();
    },

    async getConversationMessages(conversationId: string): Promise<{
      success: boolean;
      conversationId: string;
      messages: AgentStoredMessage[];
      mode?: string;
      error?: string;
    }> {
      const headers = await buildHeaders();
      const res = await fetch(
        `${cleanBaseUrl}/api/agent/conversations/${encodeURIComponent(conversationId)}/messages`,
        {
          method: 'GET',
          headers,
          cache: 'no-store',
        }
      );
      return res.json();
    },

    async archiveConversation(id: string): Promise<{ success: boolean; error?: string }> {
      const headers = await buildHeaders();
      const res = await fetch(
        `${cleanBaseUrl}/api/agent/conversations?id=${encodeURIComponent(id)}`,
        {
          method: 'DELETE',
          headers,
        }
      );
      return res.json();
    },
  };
}
