// The report address on Vercel. The work is in _report.mjs
import { handle } from './_report.mjs';
const go = (req) => handle(req, process.env.REPORT_WEBHOOK, (req.headers.get('x-forwarded-for') || '').split(',')[0].trim());
export { go as GET, go as POST };
