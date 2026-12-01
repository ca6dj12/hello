/* =============================================================
   사장님이 /admin 에서 올린 메뉴 사진 내주기
     GET /api/photo?id=<16자리>  → 사진 (없으면 404)
   사진은 api/menu.js 의 action "photo" 로 deadly_sins_photo 에 담긴다.
   id 가 사진 내용의 해시라 같은 주소의 사진은 바뀌지 않으므로 오래 묶어 둔다.
   ============================================================= */
'use strict';
const { neon } = require('@neondatabase/serverless');

const ID = /^[0-9a-f]{16}$/;

module.exports = async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.status(405).end();
  const id = String((req.query && req.query.id) || '');
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  const missing = () => { res.setHeader('Cache-Control', 'public, max-age=60'); return res.status(404).end(); };
  if (!ID.test(id) || !url) return missing();
  try {
    const rows = await neon(url).query('select type, data from deadly_sins_photo where id = $1', [id]);
    if (!rows[0]) return missing();
    const buf = Buffer.from(rows[0].data, 'base64');
    res.setHeader('Content-Type', rows[0].type);
    res.setHeader('Content-Length', String(buf.length));
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.status(200).end(req.method === 'HEAD' ? undefined : buf);
  } catch (e) {
    // 표가 아직 없음(사진을 한 번도 안 올림) 등
    if (!/does not exist/.test(String(e && e.message))) console.error('[photo]', e && e.message);
    return missing();
  }
};
