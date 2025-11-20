import type { FastifyReply } from 'fastify';

export type SSEClient = {
  userId: string;
  send: (event: string, data: unknown) => void;
  close: () => void;
};

class SSEHub {
  private clients = new Map<string, Set<SSEClient>>();

  add(userId: string, reply: FastifyReply): SSEClient {
    reply.raw.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });
    const send = (event: string, data: unknown) => {
      reply.raw.write(`event: ${event}\n`);
      reply.raw.write(`data: ${JSON.stringify(data)}\n\n`);
    };
    const client: SSEClient = {
      userId,
      send,
      close: () => reply.raw.end(),
    };
    if (!this.clients.has(userId)) this.clients.set(userId, new Set());
    this.clients.get(userId)!.add(client);
    return client;
  }

  remove(client: SSEClient) {
    const set = this.clients.get(client.userId);
    if (!set) return;
    set.delete(client);
    if (set.size === 0) this.clients.delete(client.userId);
  }

  broadcast(userId: string, event: string, data: unknown) {
    const set = this.clients.get(userId);
    if (!set) return;
    for (const c of set) {
      c.send(event, data);
    }
  }
}

export const sseHub = new SSEHub();
