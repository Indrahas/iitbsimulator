// The report address on Cloudflare Pages. The work is in api/_report.mjs
import { handle } from '../../api/_report.mjs';
export const onRequest = ({ request, env }) => handle(request, env.REPORT_WEBHOOK, request.headers.get('cf-connecting-ip') || '');
