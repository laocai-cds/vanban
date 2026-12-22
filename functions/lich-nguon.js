// Lấy trang lịch công tác tuần (công khai) của xã Văn Bàn để trang lich-cong-tac.html đọc.
// Chỉ gọi đúng một địa chỉ cố định; tham số duy nhất là số tuần lệch (-8..8).
const NGUON = 'https://laocai.net.vn/xavanban/';
const CHO_PHEP = ['https://laocai-cds.github.io'];

export async function onRequestGet({ request }) {
  const q = new URL(request.url).searchParams;
  const moi = q.get('moi') === '1'; // nút Đồng bộ: bỏ qua bộ đệm
  const w = parseInt(q.get('week') || '0', 10);
  const week = Number.isFinite(w) ? Math.max(-8, Math.min(8, w)) : 0;
  const origin = request.headers.get('Origin');
  const head = {
    'Content-Type': 'text/plain; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Vary': 'Origin'
  };
  if (CHO_PHEP.includes(origin)) head['Access-Control-Allow-Origin'] = origin;
  try {
    const thamSo = new URLSearchParams();
    if (week) thamSo.set('week_offset', week);
    if (moi) thamSo.set('_', Date.now());
    const s = thamSo.toString();
    const r = await fetch(NGUON + (s ? '?' + s : ''), {
      cf: moi ? { cacheTtl: 0 } : { cacheTtl: 300, cacheEverything: true }
    });
    if (!r.ok) return new Response('Trang lịch trả lỗi ' + r.status, { status: 502, headers: head });
    head['Cache-Control'] = moi ? 'no-store' : 'public, max-age=300';
    return new Response(await r.text(), { headers: head });
  } catch (e) {
    return new Response('Không kết nối được trang lịch', { status: 502, headers: head });
  }
}
