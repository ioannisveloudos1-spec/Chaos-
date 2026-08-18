import express from "express";
import path from "path";

const app = express();
const PORT = 3000;

const distPath = path.join(process.cwd(), "dist");
app.use(express.static(distPath));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Fallback for SPA routing in Express 5
app.use((_req, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});
