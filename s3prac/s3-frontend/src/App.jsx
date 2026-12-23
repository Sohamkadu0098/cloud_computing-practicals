import { useState } from "react";

const API = "http://localhost:4000";

export default function App() {
  const [username, setUsername] = useState("");
  const [file, setFile] = useState(null);
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState("Ready");

  const styles = {
  page: {
    minHeight: "100vh",
    background: "#f4f5f7",
    padding: "36px 16px",
    fontFamily: "system-ui, -apple-system, sans-serif",
    color: "#0f172a",
    colorScheme: "light",
  },
  card: {
    maxWidth: 620,
    background: "#ffffff",
    border: "1px solid #d4d9e2",
    borderRadius: 6,
    padding: 20,
    color: "#0f172a",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "baseline",
    paddingBottom: 12,
    marginBottom: 16,
    borderBottom: "1px solid #e2e8f0",
  },
  title: { margin: 0, fontSize: 18, fontWeight: 600, color: "#0f172a" },
  tag: { fontSize: 12, color: "#475569", fontFamily: "ui-monospace, monospace" },
  row: { display: "grid", gridTemplateColumns: "1fr auto auto", gap: 8, marginBottom: 12 },
  uploadRow: { display: "flex", gap: 8, alignItems: "center", marginBottom: 16 },
  input: {
    padding: "7px 10px",
    background: "#ffffff",
    color: "#0f172a",
    border: "1px solid #cbd5e1",
    borderRadius: 4,
    fontSize: 14,
  },
  fileInput: { flex: 1, fontSize: 13, color: "#334155" },
  btn: {
    padding: "7px 12px",
    background: "#f8fafc",
    color: "#0f172a",
    border: "1px solid #cbd5e1",
    borderRadius: 4,
    fontSize: 13,
    cursor: "pointer",
  },
  primaryBtn: {
    padding: "7px 14px",
    background: "#1d4ed8",
    color: "#ffffff",
    border: "1px solid #1d4ed8",
    borderRadius: 4,
    fontSize: 13,
    cursor: "pointer",
  },
  list: {
    listStyle: "none",
    margin: 0,
    padding: 0,
    border: "1px solid #e2e8f0",
    borderRadius: 4,
    background: "#ffffff",
  },
  listItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "8px 12px",
    borderBottom: "1px solid #e2e8f0",
    fontSize: 13,
    color: "#0f172a",
  },
  keyText: { fontFamily: "ui-monospace, monospace", wordBreak: "break-all", color: "#0f172a" },
  smallBtn: {
    padding: "4px 10px",
    background: "#ffffff",
    color: "#0f172a",
    border: "1px solid #cbd5e1",
    borderRadius: 4,
    fontSize: 12,
    cursor: "pointer",
    marginLeft: 12,
  },
  empty: { padding: "12px", fontSize: 13, color: "#64748b" },
  status: {
    marginTop: 12,
    padding: "8px 10px",
    background: "#f8fafc",
    borderRadius: 4,
    fontSize: 12,
    color: "#334155",
  },
};

  async function loadFiles(targetUser = username) {
    const user = targetUser.trim();
    if (!user) return setStatus("Enter a username first.");
    const res = await fetch(`${API}/files?user=${encodeURIComponent(user)}`);
    const data = await res.json();
    if (!res.ok) return setStatus(data.error || "Failed to list files.");
    setFiles(data.files || []);
    setStatus(`${data.files?.length || 0} object(s) under ${user}/`);
  }

  async function createFolder() {
    const user = username.trim();
    if (!user) return setStatus("Enter a username first.");
    const res = await fetch(`${API}/folder`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: user }),
    });
    const data = await res.json();
    if (!res.ok) return setStatus(data.error || "Failed to create folder.");
    setStatus(`Created prefix ${data.folder}`);
    await loadFiles(user);
  }

  async function uploadFile(e) {
    e.preventDefault();
    const user = username.trim();
    if (!user || !file) return setStatus("Pick a username and a file.");

    const signRes = await fetch(`${API}/upload-url`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: user,
        filename: file.name,
        contentType: file.type || "application/octet-stream",
      }),
    });
    const { url, key, error } = await signRes.json();
    if (!signRes.ok) return setStatus(error || "Could not get upload URL.");

    const putRes = await fetch(url, {
      method: "PUT",
      headers: { "Content-Type": file.type || "application/octet-stream" },
      body: file,
    });
    if (!putRes.ok) return setStatus(`Upload failed (${putRes.status}).`);

    setStatus(`Uploaded ${key}`);
    setFile(null);
    await loadFiles(user);
  }

  async function retrieveFile(key) {
    const res = await fetch(`${API}/download-url?key=${encodeURIComponent(key)}`);
    const data = await res.json();
    if (!res.ok) return setStatus(data.error || "Could not get download URL.");
    window.open(data.url, "_blank", "noopener,noreferrer");
  }

  return (
    <div style={styles.page}>
      <main style={styles.card}>
        <div style={styles.header}>
          <h2 style={styles.title}>S3 Object Store</h2>
          <span style={styles.tag}>prefix: {username.trim() || "none"}/</span>
        </div>

        <div style={styles.row}>
          <input
            style={styles.input}
            placeholder="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <button type="button" style={styles.btn} onClick={createFolder}>
            Create Folder
          </button>
          <button type="button" style={styles.btn} onClick={() => loadFiles()}>
            List
          </button>
        </div>

        <form onSubmit={uploadFile} style={styles.uploadRow}>
          <input
            type="file"
            style={styles.fileInput}
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
          <button type="submit" style={styles.primaryBtn}>
            Upload
          </button>
        </form>

        <ul style={styles.list}>
          {files.length === 0 ? (
            <li style={styles.empty}>No objects listed.</li>
          ) : (
            files.map((key) => (
              <li key={key} style={styles.listItem}>
                <span style={styles.keyText}>{key}</span>
                <button
                  type="button"
                  style={styles.smallBtn}
                  onClick={() => retrieveFile(key)}
                >
                  Get
                </button>
              </li>
            ))
          )}
        </ul>

        <div style={styles.status}>{status}</div>
      </main>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f4f5f7",
    padding: "36px 16px",
    fontFamily: "system-ui, -apple-system, sans-serif",
    color: "#1e293b",
  },
  card: {
    maxWidth: 620,
    background: "#ffffff",
    border: "1px solid #d4d9e2",
    borderRadius: 6,
    padding: 20,
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "baseline",
    paddingBottom: 12,
    marginBottom: 16,
    borderBottom: "1px solid #e2e8f0",
  },
  title: { margin: 0, fontSize: 18, fontWeight: 600 },
  tag: { fontSize: 12, color: "#64748b", fontFamily: "ui-monospace, monospace" },
  row: { display: "grid", gridTemplateColumns: "1fr auto auto", gap: 8, marginBottom: 12 },
  uploadRow: { display: "flex", gap: 8, alignItems: "center", marginBottom: 16 },
  input: {
    padding: "7px 10px",
    border: "1px solid #cbd5e1",
    borderRadius: 4,
    fontSize: 14,
  },
  fileInput: { flex: 1, fontSize: 13, color: "#475569" },
  btn: {
    padding: "7px 12px",
    background: "#f8fafc",
    border: "1px solid #cbd5e1",
    borderRadius: 4,
    fontSize: 13,
    cursor: "pointer",
  },
  primaryBtn: {
    padding: "7px 14px",
    background: "#1d4ed8",
    color: "#ffffff",
    border: "1px solid #1d4ed8",
    borderRadius: 4,
    fontSize: 13,
    cursor: "pointer",
  },
  list: {
    listStyle: "none",
    margin: 0,
    padding: 0,
    border: "1px solid #e2e8f0",
    borderRadius: 4,
  },
  listItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "8px 12px",
    borderBottom: "1px solid #e2e8f0",
    fontSize: 13,
  },
  keyText: { fontFamily: "ui-monospace, monospace", wordBreak: "break-all" },
  smallBtn: {
    padding: "4px 10px",
    background: "#ffffff",
    border: "1px solid #cbd5e1",
    borderRadius: 4,
    fontSize: 12,
    cursor: "pointer",
    marginLeft: 12,
  },
  empty: { padding: "12px", fontSize: 13, color: "#64748b" },
  status: {
    marginTop: 12,
    padding: "8px 10px",
    background: "#f8fafc",
    borderRadius: 4,
    fontSize: 12,
    color: "#475569",
  },
};