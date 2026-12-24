import { NAV_PILL_STYLES } from "../html/nav-pills";

/**
 * Stand-in protected page used while origin proxy is off.
 * Operators smoke-test admission here; visitors see the real site after Go live.
 */
export function renderProtectedDemo(options: { queueName: string; visitorId: string }): string {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Admission works · TideGuard</title>
    <link rel="icon" href="/brand/favicon.png" type="image/png" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,650&family=Source+Sans+3:wght@400;600&display=swap" rel="stylesheet" />
    <style>
      :root {
        --bg: #07151c;
        --surface: #0b1f2a;
        --text: #e8f1f5;
        --muted: #8aa4b0;
        --accent: #2bb0a6;
        --accent-2: #3dd6c8;
        --line: color-mix(in oklab, var(--text) 14%, transparent);
        --warn: #e2b15c;
      }
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        padding: 2rem;
        font-family: "Source Sans 3", "Segoe UI", sans-serif;
        color: var(--text);
        background:
          radial-gradient(circle at 20% 0%, color-mix(in oklab, var(--accent) 22%, transparent), transparent 45%),
          linear-gradient(165deg, var(--bg), var(--surface));
      }
      main { width: min(100%, 34rem); }
      .eyebrow {
        margin: 0 0 0.75rem;
        font-size: 0.85rem;
        font-weight: 600;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--accent);
      }
      h1 {
        margin: 0 0 0.75rem;
        font-family: "Fraunces", Georgia, serif;
        font-size: clamp(2.2rem, 5vw, 3rem);
        font-weight: 650;
        letter-spacing: -0.02em;
        text-wrap: balance;
      }
      p {
        margin: 0 0 0.75rem;
        line-height: 1.6;
        color: var(--muted);
        max-width: 46ch;
      }
      code {
        font-size: 0.9em;
        color: var(--text);
      }
      a { color: var(--accent); }
      .note {
        margin: 1.1rem 0 0;
        padding: 0.85rem 0.9rem;
        border-left: 3px solid var(--warn);
        background: color-mix(in oklab, var(--warn) 10%, transparent);
        color: var(--muted);
        line-height: 1.45;
        max-width: none;
      }
      .actions { margin-top: 1.5rem; }
      ${NAV_PILL_STYLES}
    </style>
  </head>
  <body>
    <main>
      <p class="eyebrow">Demo mode · origin not live</p>
      <h1>Admission works</h1>
      <p>
        TideGuard admitted queue <code>${escapeHtml(options.queueName)}</code>
        as visitor <code>${escapeHtml(options.visitorId)}</code>.
      </p>
      <p>
        This page stands in for your protected site while origin proxy is off.
        After you go live, admitted visitors reach the real site instead.
      </p>
      <p class="note">
        Going live needs admin access and a Cloudflare account that can manage the zone
        and point the hostname at this Worker.
      </p>
      <div class="actions nav-pills">
        <a href="/admin">Open admin</a>
      </div>
    </main>
  </body>
</html>`;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
