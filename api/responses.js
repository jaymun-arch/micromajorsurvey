// 경과 보기: 비밀번호를 서버에서 확인한 뒤 저장된 응답을 돌려줍니다.
const { redis, ready } = require("./_redis");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const pw = String(req.headers["x-admin-pw"] || "");
  if (pw !== (process.env.ADMIN_PW || "1464")) return res.status(401).json({ error: "비밀번호가 올바르지 않습니다" });
  const kind = req.query.type;
  if (kind !== "student" && kind !== "dept") return res.status(400).json({ error: "잘못된 요청" });
  if (!ready()) return res.status(500).json({ error: "저장소가 연결되지 않았습니다" });
  try {
    const list = (await redis(["LRANGE", "survey:" + kind, "0", "-1"])) || [];
    const rows = list.map(s => { try { return JSON.parse(s); } catch (e) { return null; } }).filter(Boolean);
    return res.status(200).json({ rows });
  } catch (e) {
    return res.status(500).json({ error: "불러오지 못했습니다" });
  }
};
