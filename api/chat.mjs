// The chat's address on Vercel. The work is in _chat.mjs
import { chat, redis } from './_chat.mjs';
const E = process.env,
  url = E.KV_REST_API_URL || E.UPSTASH_REDIS_REST_URL,
  token = E.KV_REST_API_TOKEN || E.UPSTASH_REDIS_REST_TOKEN,
  go = (req) =>
    chat(req, { db: redis(url, token), admin: E.CHAT_ADMIN, salt: token }, (req.headers.get('x-forwarded-for') || '').split(',')[0].trim());
export { go as GET, go as POST };
