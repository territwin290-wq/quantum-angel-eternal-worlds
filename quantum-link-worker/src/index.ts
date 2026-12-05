export { CallRoom } from "./call-room";

export interface Env {
  SERVICE_STAGE: string;
  ALLOWED_ORIGIN?: string;
  CALL_ROOMS: DurableObjectNamespace;
}

const json = (body: unknown, status = 200, headers: HeadersInit = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");
    const cors: Record<string, string> = {};
    if (origin && env.ALLOWED_ORIGIN && origin === env.ALLOWED_ORIGIN) {
      cors["access-control-allow-origin"] = origin;
      cors["vary"] = "Origin";
      cors["access-control-allow-headers"] = "authorization, content-type";
      cors["access-control-allow-methods"] = "GET, POST, OPTIONS";
    }
    if (request.method === "OPTIONS") {
      if (!origin || !env.ALLOWED_ORIGIN || origin !== env.ALLOWED_ORIGIN) {
        return new Response(null, { status: 403, headers: cors });
      }
      return new Response(null, { status: 204, headers: cors });
    }
    if (url.pathname === "/health" && request.method === "GET") {
      return json({ service: "QUANTUM LINK", status: "scaffold-ready", stage: env.SERVICE_STAGE, authentication: "not-configured", calling: "not-enabled" }, 200, cors);
    }
    if (url.pathname.startsWith("/v1/")) {
      return json({ error: "service_not_configured", message: "QUANTUM ID authentication and the protected API are not deployed yet." }, 503, cors);
    }
    return json({ error: "not_found" }, 404, cors);
  },
};
