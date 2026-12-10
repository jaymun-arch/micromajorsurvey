// 설문 제출: 응답 행을 저장소 목록(survey:student / survey:dept)에 추가합니다.
const { redis, ready } = require("./_redis");
const COLS = { student: 8, dept: 9 };

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  if (!ready()) return res.status(500).json({ error: "저장소가 연결되지 않았습니다" });
  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = null; } }
  const cols = b && COLS[b.kind];
  if (!cols || !Array.isArray(b.rows) || !b.rows.length) return res.status(400).json({ error: "잘못된 요청" });
  const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); // 한국 날짜
  const rows = b.rows.slice(0, 20).map(r => {
    const a = Array.from({ length: cols }, (_, i) => String(r && r[i] != null ? r[i] : "").slice(0, 3000));
    a[0] = day;
    return JSON.stringify(a);
  });
  try {
    await redis(["RPUSH", "survey:" + b.kind, ...rows]);
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: "저장하지 못했습니다" });
  }
};
