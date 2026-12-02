import { neon } from '@neondatabase/serverless';

const TYPES = ['기능·사용법', '가격·도입', '보안·개인정보', '오류·불만', '제휴·기타'];

// shortcut: 스팸 방지(봇 차단·요청 횟수 제한)가 없다. 스팸이 들어오면 추가한다.
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'POST만 받아요.' });
  }

  const b = req.body || {};
  const email = String(b.email || '').trim();
  const type = String(b.type || '');
  const body = String(b.body || '').trim();

  if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 254 || !TYPES.includes(type) || !body || body.length > 5000) {
    return res.status(400).json({ error: '입력을 확인해 주세요.' });
  }

  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  const ref = `Q${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}-${Math.random().toString(36).slice(2, 6)}`;

  try {
    const sql = neon(process.env.DATABASE_URL);
    await sql`insert into inquiries (ref, email, type, body) values (${ref}, ${email}, ${type}, ${body})`;
    return res.status(200).json({ ref });
  } catch (e) {
    return res.status(500).json({ error: '저장하지 못했어요.' });
  }
}
