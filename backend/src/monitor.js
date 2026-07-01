const axios = require("axios");
const db = require("./db");

async function checkUrl(row) {
  const start = Date.now();

  try {
    const response = await axios.get(row.url, {
      timeout: 5000,
      validateStatus: () => true
    });

    const responseTime = Date.now() - start;
    const isUp = response.status >= 200 && response.status < 400 ? 1 : 0;

    db.prepare(`
      INSERT INTO checks 
      (url_id, status_code, response_time_ms, is_up, error)
      VALUES (?, ?, ?, ?, ?)
    `).run(row.id, response.status, responseTime, isUp, null);

    console.log(`[CHECK] ${row.url} - ${response.status} - ${responseTime}ms`);
  } catch (error) {
    const responseTime = Date.now() - start;

    db.prepare(`
      INSERT INTO checks 
      (url_id, status_code, response_time_ms, is_up, error)
      VALUES (?, ?, ?, ?, ?)
    `).run(row.id, null, responseTime, 0, error.message);

    console.log(`[CHECK] ${row.url} - DOWN - ${error.message}`);
  }
}

async function runChecks() {
  const urls = db.prepare("SELECT * FROM urls").all();

  for (const url of urls) {
    await checkUrl(url);
  }
}

module.exports = {
  checkUrl,
  runChecks
};
