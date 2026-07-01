import React, { useEffect, useState } from "react";
//import { useEffect, useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

function App() {
  const [urls, setUrls] = useState([]);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  async function fetchUrls() {
    try {
      const res = await fetch(`${API_BASE}/urls`);
      const data = await res.json();
      setUrls(data);
    } catch {
      setError("Unable to fetch monitored URLs");
    }
  }

  async function addUrl(e) {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch(`${API_BASE}/urls`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ url })
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to add URL");
        return;
      }

      setUrl("");
      fetchUrls();
    } catch {
      setError("Failed to connect to backend");
    }
  }

  async function deleteUrl(id) {
    await fetch(`${API_BASE}/urls/${id}`, {
      method: "DELETE"
    });

    fetchUrls();
  }

  useEffect(() => {
    fetchUrls();

    const interval = setInterval(fetchUrls, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h1>Simple Uptime Monitor</h1>
        <p>Monitor URLs and check their latest status every minute.</p>

        <form onSubmit={addUrl} style={styles.form}>
          <input
            style={styles.input}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
          />
          <button style={styles.button}>Add URL</button>
        </form>

        {error && <p style={styles.error}>{error}</p>}

        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>URL</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>HTTP Code</th>
              <th style={styles.th}>Response Time</th>
              <th style={styles.th}>Last Checked</th>
              <th style={styles.th}>Action</th>
            </tr>
          </thead>

          <tbody>
            {urls.length === 0 && (
              <tr>
                <td style={styles.td} colSpan="6">
                  No URLs monitored yet.
                </td>
              </tr>
            )}

            {urls.map((item) => (
              <tr key={item.id}>
                <td style={styles.td}>{item.url}</td>
                <td style={styles.td}>
                  {item.is_up === null ? (
                    <span>Pending</span>
                  ) : item.is_up ? (
                    <span style={styles.up}>UP</span>
                  ) : (
                    <span style={styles.down}>DOWN</span>
                  )}
                </td>
                <td style={styles.td}>{item.status_code || "-"}</td>
                <td style={styles.td}>
                  {item.response_time_ms ? `${item.response_time_ms} ms` : "-"}
                </td>
                <td style={styles.td}>
                  {item.checked_at
                    ? new Date(item.checked_at).toLocaleString()
                    : "-"}
                </td>
                <td style={styles.td}>
                  <button
                    style={styles.deleteButton}
                    onClick={() => deleteUrl(item.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <p style={styles.note}>
          The dashboard refreshes every 5 seconds. Backend health checks run every
          1 minute.
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    fontFamily: "Arial, sans-serif",
    background: "#f5f5f5",
    minHeight: "100vh",
    padding: "40px"
  },
  container: {
    maxWidth: "1000px",
    margin: "0 auto",
    background: "#fff",
    padding: "24px",
    borderRadius: "10px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
  },
  form: {
    display: "flex",
    gap: "10px",
    marginBottom: "20px"
  },
  input: {
    flex: 1,
    padding: "10px",
    fontSize: "16px"
  },
  button: {
    padding: "10px 16px",
    fontSize: "16px",
    cursor: "pointer"
  },
  deleteButton: {
    padding: "6px 10px",
    cursor: "pointer"
  },
  table: {
    width: "100%",
    borderCollapse: "collapse"
  },
  th: {
    borderBottom: "2px solid #ddd",
    padding: "10px",
    textAlign: "left"
  },
  td: {
    borderBottom: "1px solid #ddd",
    padding: "10px"
  },
  up: {
    color: "green",
    fontWeight: "bold"
  },
  down: {
    color: "red",
    fontWeight: "bold"
  },
  error: {
    color: "red"
  },
  note: {
    marginTop: "20px",
    color: "#555"
  }
};

export default App;
