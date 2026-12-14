// 관리자 전용: 응답ID로 응답 삭제(테스트 응답 정리용). 비밀번호를 서버에서 확인합니다.
const { redis, ready } = require("./_redis");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const pw = String(req.headers["x-admin-pw"] || "");
  if (pw !== (process.env.ADMIN_PW || "1464")) return res.status(401).json({ error: "비밀번호가 올바르지 않습니다" });
  if (!ready()) return res.status(500).json({ error: "저장소가 연결되지 않았습니다" });
  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = null; } }
  const kind = b && b.kind;
  const ids = b && Array.isArray(b.ids) ? b.ids.map(String).filter(Boolean) : [];
  if ((kind !== "student" && kind !== "dept") || !ids.length) return res.status(400).json({ error: "잘못된 요청" });
  try {
    const key = "survey:" + kind;
    const list = (await redis(["LRANGE", key, "0", "-1"])) || [];
    let removed = 0;
    for (const s of list) {
      let row; try { row = JSON.parse(s); } catch (e) { continue; }
      if (row && ids.includes(String(row[1]))) removed += Number(await redis(["LREM", key, "1", s])) || 0;
    }
    return res.status(200).json({ ok: true, removed });
  } catch (e) {
    return res.status(500).json({ error: "삭제하지 못했습니다" });
  }
};
