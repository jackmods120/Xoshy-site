const { put, list } = require("@vercel/blob");
const crypto = require("crypto");

const LATEST = "xoshe/settings.json";

function codeOk(req) {
  const expected = process.env.EDITOR_CODE || "";
  const given = String(req.headers["x-editor-code"] || "");
  if (!expected || given.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "GET") {
      const { blobs } = await list({ prefix: LATEST, limit: 1 });
      const blob = blobs.find((b) => b.pathname === LATEST);
      if (!blob) return res.status(200).json({ settings: null });
      const response = await fetch(blob.url + "?v=" + Date.now(), { cache: "no-store" });
      if (!response.ok) return res.status(200).json({ settings: null });
      return res.status(200).json({ settings: await response.json() });
    }
    if (req.method === "POST") {
      if (!codeOk(req)) return res.status(401).json({ error: "wrong-code" });
      if (req.body && req.body.action === "verify") return res.status(200).json({ ok: true });
      const settings = req.body && req.body.settings;
      if (!settings || typeof settings !== "object" || Array.isArray(settings)) {
        return res.status(400).json({ error: "bad-settings" });
      }
      delete settings.code;
      const body = JSON.stringify(settings);
      if (body.length > 4_000_000) return res.status(413).json({ error: "too-large" });
      await put(LATEST, body, { access: "public", allowOverwrite: true, contentType: "application/json", cacheControlMaxAge: 0 });
      await put("xoshe/backups/settings-" + new Date().toISOString().replace(/[:.]/g, "-") + ".json", body,
        { access: "public", contentType: "application/json", cacheControlMaxAge: 0 });
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: "method-not-allowed" });
  } catch (error) {
    return res.status(500).json({ error: "storage-error" });
  }
};
