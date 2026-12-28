const http = require("node:http");

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";
const STARTED_AT = new Date().toISOString();

function getEnvName() {
  return (
    process.env.VERCEL_ENV ||
    process.env.RAILWAY_ENVIRONMENT_NAME ||
    "local"
  );
}

function getPlatform() {
  if (process.env.VERCEL) return "Vercel";
  if (process.env.RAILWAY_ENVIRONMENT_NAME) return "Railway";
  return "Local";
}

function renderHtml() {
  const platform = getPlatform();
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>一键上线测试成功 · ${platform}</title>
  <style>
    :root {
      color-scheme: dark;
      --bg: #0b0d12;
      --card: #131722;
      --border: rgba(255,255,255,0.09);
      --text: #eef1f7;
      --muted: #8f9bb3;
      --accent: #34d399;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background:
        radial-gradient(600px circle at 20% 20%, rgba(99,102,241,0.16), transparent 60%),
        radial-gradient(500px circle at 80% 80%, rgba(52,211,153,0.12), transparent 60%),
        var(--bg);
      color: var(--text);
    }
    main {
      width: 100%;
      max-width: 520px;
      padding: 32px;
      border-radius: 18px;
      background: var(--card);
      border: 1px solid var(--border);
      box-shadow: 0 24px 60px rgba(0,0,0,0.45);
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 12px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 500;
      color: var(--accent);
      background: rgba(52,211,153,0.12);
      border: 1px solid rgba(52,211,153,0.28);
    }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--accent);
      box-shadow: 0 0 12px var(--accent);
    }
    h1 {
      margin: 18px 0 8px;
      font-size: 26px;
      letter-spacing: -0.02em;
    }
    p {
      margin: 0 0 24px;
      line-height: 1.6;
      color: var(--muted);
    }
    dl {
      margin: 0;
      padding: 16px;
      border-radius: 12px;
      background: rgba(255,255,255,0.03);
      border: 1px solid var(--border);
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 10px 16px;
      font-size: 14px;
    }
    dt { color: var(--muted); }
    dd {
      margin: 0;
      text-align: right;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      word-break: break-all;
    }
    footer {
      margin-top: 18px;
      font-size: 13px;
      color: var(--muted);
    }
    a { color: #93c5fd; text-decoration: none; }
    a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <main>
    <div class="badge"><span class="dot"></span>运行正常 · Deployed on ${platform}</div>
    <h1>一键上线测试成功 🚀</h1>
    <p>这个极简 Node.js 应用直接从 GitHub 仓库构建并部署，之后每次 <code>git push</code> 都会自动重新上线。</p>
    <dl>
      <dt>平台</dt><dd>${platform}</dd>
      <dt>环境</dt><dd>${getEnvName()}</dd>
      <dt>Node 版本</dt><dd>${process.version}</dd>
      <dt>启动时间 (UTC)</dt><dd>${STARTED_AT}</dd>
      <dt>当前时间 (UTC)</dt><dd id="now">loading...</dd>
    </dl>
    <footer>健康检查接口：<a href="/health">/health</a></footer>
  </main>
  <script>
    fetch("/health")
      .then((r) => r.json())
      .then((d) => { document.getElementById("now").textContent = d.timestamp; })
      .catch(() => { document.getElementById("now").textContent = new Date().toISOString(); });
  </script>
</body>
</html>`;
}

function handleRequest(req, res) {
  const url = (req.url || "/").split("?")[0];

  if (url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(
      JSON.stringify({
        ok: true,
        service: "railway-demo",
        platform: getPlatform(),
        node: process.version,
        environment: getEnvName(),
        startedAt: STARTED_AT,
        timestamp: new Date().toISOString(),
      })
    );
    return;
  }

  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(renderHtml());
}

module.exports = handleRequest;

if (require.main === module) {
  const server = http.createServer(handleRequest);
  server.listen(PORT, HOST, () => {
    console.log(`railway-demo listening on http://${HOST}:${PORT}`);
  });
}
