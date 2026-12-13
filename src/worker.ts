interface Env {
  ASSETS: { fetch(req: Request): Promise<Response> };
}

const SECURITY_HEADERS: Record<string, string> = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "geolocation=(), microphone=(), camera=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Content-Security-Policy":
    "default-src 'self'; " +
    "script-src 'self' 'unsafe-inline' https://unpkg.com https://cdn.jsdelivr.net; " +
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
    "font-src 'self' https://fonts.gstatic.com data:; " +
    "img-src 'self' data: https:; " +
    "connect-src 'self' https://docs.google.com https://*.googleusercontent.com; " +
    "object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self';",
};

const BLOCKED_PATH_RE = /^\/(\.git|\.env|history_snapshots|server\.py|all_scanned_google_sheets_data\.json|parsed_dashboard_data\.json|.*\.py$|.*\.log$)/i;

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (BLOCKED_PATH_RE.test(url.pathname)) {
      return new Response("Forbidden", { status: 403, headers: SECURITY_HEADERS });
    }
    const assetRes = await env.ASSETS.fetch(request);
    const headers = new Headers(assetRes.headers);
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
      headers.set(k, v);
    }
    return new Response(assetRes.body, {
      status: assetRes.status,
      statusText: assetRes.statusText,
      headers,
    });
  },
};
