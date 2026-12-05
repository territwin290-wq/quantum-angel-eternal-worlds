/**
 * Durable Object placeholder for future call-scoped WebSocket signaling.
 *
 * Intentionally rejects connections until authenticated call membership,
 * invitation/acceptance state, rate limits, and TURN configuration are live.
 * Do not expose this object as a working calling service yet.
 */
export class CallRoom implements DurableObject {
  constructor(private readonly state: DurableObjectState) {}

  async fetch(_request: Request): Promise<Response> {
    return new Response(JSON.stringify({
      error: "calling_not_enabled",
      message: "Call signaling is disabled until QUANTUM ID authorization is implemented.",
    }), {
      status: 503,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
    });
  }
}
