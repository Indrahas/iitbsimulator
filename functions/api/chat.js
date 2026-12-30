// The chat's address on Cloudflare Pages. The work is in api/_chat.mjs
import { chat, redis } from '../../api/_chat.mjs';
export const onRequest = ({ request, env }) =>
  chat(
    request,
    { db: redis(env.KV_REST_API_URL, env.KV_REST_API_TOKEN), admin: env.CHAT_ADMIN, salt: env.KV_REST_API_TOKEN },
    request.headers.get('cf-connecting-ip') || '',
  );
