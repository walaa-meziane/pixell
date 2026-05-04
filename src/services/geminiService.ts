/**
 * Samu AI Service
 * Communicates with the Django backend for AI logic.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8080/api';
const WS_BASE_URL = API_BASE_URL.replace('http', 'ws').replace('/api', '/ws');

export async function getDiagnosisSuggestions(symptoms: string, age: number, gender: string) {
  try {
    const response = await fetch(`${API_BASE_URL}/samu/ai/triage/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ symptoms, age, gender }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || 'Failed to get diagnosis suggestions');
    }

    return await response.json();
  } catch (error) {
    console.error('AI Triage Error:', error);
    throw error;
  }
}

/**
 * WebSocket helper for Samu AI Chat
 */
export class SamuAIWebSocket {
  private socket: WebSocket | null = null;
  private onMessageCallback: (data: any) => void;
  private onErrorCallback: (error: any) => void;

  constructor(onMessage: (data: any) => void, onError: (error: any) => void) {
    this.onMessageCallback = onMessage;
    this.onErrorCallback = onError;
  }

  connect() {
    this.socket = new WebSocket(`${WS_BASE_URL}/ai-chat/`);

    this.socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      this.onMessageCallback(data);
    };

    this.socket.onerror = (error) => {
      console.error('Samu AI WebSocket Error:', error);
      this.onErrorCallback(error);
    };

    this.socket.onclose = () => {
      console.log('Samu AI WebSocket closed. Reconnecting...');
      setTimeout(() => this.connect(), 3000);
    };
  }

  sendMessage(message: string) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({ action: 'agent_response', message }));
    }
  }

  analyzeDossier(patient: any, query: string) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({ action: 'analyze_dossier', patient, query }));
    }
  }

  close() {
    if (this.socket) {
      this.socket.onclose = null; // Prevent reconnect on intentional close
      this.socket.close();
    }
  }
}

// Legacy helper for backward compatibility where needed, 
// though we recommend using the WebSocket for chat.
export async function analyzePatientDossier(patient: any, query: string) {
  return new Promise<string>((resolve, reject) => {
    const timeout = setTimeout(() => {
      ws.close();
      reject(new Error('Connection timeout - AI service unreachable'));
    }, 10000);

    const ws = new SamuAIWebSocket(
      (data) => {
        if (data.action === 'analyze_dossier') {
          clearTimeout(timeout);
          resolve(data.response);
          ws.close();
        } else if (data.type === 'error') {
          clearTimeout(timeout);
          reject(new Error(data.error || 'AI analysis failed'));
          ws.close();
        }
      },
      (err) => {
        clearTimeout(timeout);
        reject(err);
      }
    );
    ws.connect();

    const checkInterval = setInterval(() => {
      // @ts-ignore
      if (ws.socket?.readyState === WebSocket.OPEN) {
        clearInterval(checkInterval);
        ws.analyzeDossier(patient, query);
      }
    }, 100);
  });
}

export async function getAgentResponse(message: string) {
  return new Promise<any>((resolve, reject) => {
    const timeout = setTimeout(() => {
      ws.close();
      reject(new Error('Connection timeout - AI service unreachable'));
    }, 10000);

    const ws = new SamuAIWebSocket(
      (data) => {
        if (data.action === 'agent_response') {
          clearTimeout(timeout);
          resolve(data.response);
          ws.close();
        } else if (data.type === 'error') {
          clearTimeout(timeout);
          reject(new Error(data.error || 'AI response failed'));
          ws.close();
        }
      },
      (err) => {
        clearTimeout(timeout);
        reject(err);
      }
    );
    ws.connect();

    const checkInterval = setInterval(() => {
      // @ts-ignore
      if (ws.socket?.readyState === WebSocket.OPEN) {
        clearInterval(checkInterval);
        ws.sendMessage(message);
      }
    }, 100);
  });
}

// These are no longer used as API keys are backend-only.
export const hasGeminiApiKey = () => true; 
export const setGeminiApiKey = (_key: string) => {};
export const clearGeminiApiKey = () => {};