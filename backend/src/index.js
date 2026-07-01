const express = require("express");
const cors = require("cors");
const cron = require("node-cron");
const db = require("./db");
const { checkUrl, runChecks } = require("./monitor");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "backend-ok" });
});

app.post("/urls", async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: "URL is required" });
  }

  try {
    new URL(url);
  } catch {
    return res.status(400).json({ error: "Invalid URL format" });
  }

  try {
    const result = db.prepare("INSERT INTO urls (url) VALUES (?)").run(url);
    const newUrl = db.prepare("SELECT * FROM urls WHERE id = ?").get(result.lastInsertRowid);

    await checkUrl(newUrl);

    res.status(201).json(newUrl);
  } catch (error) {
    if (error.message.includes("UNIQUE")) {
      return res.status(409).json({ error: "URL already exists" });
    }

    res.status(500).json({ error: error.message });
  }
});

app.get("/urls", (req, res) => {
  const rows = db.prepare(`
    SELECT 
      u.id,
      u.url,
      u.created_at,
      c.status_code,
      c.response_time_ms,
      c.is_up,
      c.checked_at,
      c.error
    FROM urls u
    LEFT JOIN checks c ON c.id = (
      SELECT id FROM checks 
      WHERE url_id = u.id 
      ORDER BY checked_at DESC 
      LIMIT 1
    )
    ORDER BY u.id DESC
  `).all();

  res.json(rows.map(row => ({
    ...row,
    is_up: row.is_up === null ? null : Boolean(row.is_up)
  })));
});

app.get("/urls/:id/checks", (req, res) => {
  const checks = db.prepare(`
    SELECT * FROM checks
    WHERE url_id = ?
    ORDER BY checked_at DESC
    LIMIT 20
  `).all(req.params.id);

  res.json(checks.map(check => ({
    ...check,
    is_up: Boolean(check.is_up)
  })));
});

app.delete("/urls/:id", (req, res) => {
  db.prepare("DELETE FROM checks WHERE url_id = ?").run(req.params.id);
  db.prepare("DELETE FROM urls WHERE id = ?").run(req.params.id);

  res.json({ message: "URL deleted" });
});

// Run checks every minute
cron.schedule("* * * * *", () => {
  console.log("Running scheduled checks...");
  runChecks();
});

app.listen(PORT, () => {
  console.log(`Backend API running on port ${PORT}`);
});
