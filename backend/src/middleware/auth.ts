import { FastifyRequest, FastifyReply } from 'fastify';
import { supabaseAnon } from '../lib/supabase';
import { env } from '../env';

export async function requireAuth(req: FastifyRequest, reply: FastifyReply) {
  const auth = req.headers.authorization;
  // Support token via query string for SSE/EventSource usage where headers cannot be set
  const q: any = (req as any).query || {};
  const qsToken = typeof q.token === 'string' ? q.token : undefined;
  const headerToken = auth && auth.startsWith('Bearer ') ? auth.slice('Bearer '.length) : undefined;
  const token = headerToken || qsToken;
  if (!token) {
    return reply.code(401).send({ code: 'unauthorized', message: 'Missing bearer token' });
  }
  // Demo mode: allow a mock user token
  if (!supabaseAnon && env.demoMode) {
    const demoUserId = (req.headers['x-demo-user-id'] as string) || '00000000-0000-4000-a000-000000000001';
    if (token === 'demo') {
      // @ts-ignore
      req.user = { id: demoUserId, email: 'demo@example.com', aud: 'authenticated' };
      return;
    }
    return reply.code(500).send({ code: 'config_error', message: 'Supabase not configured; use Bearer demo in DEMO_MODE' });
  }
  if (!supabaseAnon) {
    return reply.code(500).send({ code: 'config_error', message: 'Supabase not configured' });
  }
  const { data, error } = await supabaseAnon.auth.getUser(token);
  if (error || !data?.user) {
    return reply.code(401).send({ code: 'unauthorized', message: 'Invalid token' });
  }
  // @ts-ignore attach user on request
  req.user = data.user;
}

