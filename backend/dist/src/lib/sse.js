class SSEHub {
    clients = new Map();
    add(userId, reply) {
        reply.raw.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            Connection: 'keep-alive',
        });
        const send = (event, data) => {
            reply.raw.write(`event: ${event}\n`);
            reply.raw.write(`data: ${JSON.stringify(data)}\n\n`);
        };
        const client = {
            userId,
            send,
            close: () => reply.raw.end(),
        };
        if (!this.clients.has(userId))
            this.clients.set(userId, new Set());
        this.clients.get(userId).add(client);
        return client;
    }
    remove(client) {
        const set = this.clients.get(client.userId);
        if (!set)
            return;
        set.delete(client);
        if (set.size === 0)
            this.clients.delete(client.userId);
    }
    broadcast(userId, event, data) {
        const set = this.clients.get(userId);
        if (!set)
            return;
        for (const c of set) {
            c.send(event, data);
        }
    }
}
export const sseHub = new SSEHub();
