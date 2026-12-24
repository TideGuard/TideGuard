import { env, exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";
import { VERSION } from "../src/version";

describe("GET /health", () => {
  it("returns service health metadata", async () => {
    const response = await exports.default.fetch(new Request("https://example.com/health"));
    expect(response.status).toBe(200);

    const body = await response.json<{
      status: string;
      service: string;
      version: string;
      environment: string;
      time: string;
    }>();

    expect(body.status).toBe("ok");
    expect(body.service).toBe("tideguard");
    expect(body.version).toBe(VERSION);
    expect(body.environment).toBe(env.ENVIRONMENT);
    expect(Number.isNaN(Date.parse(body.time))).toBe(false);
  });
});

describe("GET /", () => {
  it("serves the first-run welcome page when setup is incomplete", async () => {
    await exports.default.fetch(
      new Request("https://example.com/api/admin/reset", {
        method: "POST",
        headers: { authorization: "Bearer test-token-secret-do-not-use-in-production" },
      }),
    );
    const response = await exports.default.fetch(new Request("https://example.com/"));
    expect(response.status).toBe(200);
    const html = await response.text();
    expect(html).toContain("Welcome to TideGuard");
    expect(html).toContain("first-time setup");
    expect(html).toContain("TOKEN_SECRET");
    expect(html).toContain("Cloudflare account");
    expect(html).toContain('href="/admin"');
    expect(html).toContain("Start setup");
    expect(html).not.toContain('href="/wait');
    expect(html).not.toContain('href="/demo"');
    expect(html).not.toContain('href="/cost"');
  });

  it("uses the welcome page as a catch-all until setup is complete", async () => {
    await exports.default.fetch(
      new Request("https://example.com/api/admin/reset", {
        method: "POST",
        headers: { authorization: "Bearer test-token-secret-do-not-use-in-production" },
      }),
    );

    for (const path of ["/wait", "/demo", "/cost", "/missing"]) {
      const response = await exports.default.fetch(new Request(`https://example.com${path}`));
      expect(response.status).toBe(200);
      expect(await response.text()).toContain("Welcome to TideGuard");
    }

    const admin = await exports.default.fetch(new Request("https://example.com/admin"));
    expect(admin.status).toBe(200);
    expect(await admin.text()).toContain("TideGuard Admin");

    const health = await exports.default.fetch(new Request("https://example.com/health"));
    expect(health.status).toBe(200);
  });
});

describe("unknown routes", () => {
  it("returns a typed 404 payload", async () => {
    const { resetAdmin, setupAdmin } = await import("./helpers/admin-setup");
    await resetAdmin();
    await setupAdmin();
    const response = await exports.default.fetch(new Request("https://example.com/missing"));
    expect(response.status).toBe(404);

    const body = await response.json<{
      error: { code: string; message: string };
    }>();

    expect(body.error.code).toBe("not_found");
  });
});

describe("QueueRoom Durable Object", () => {
  it("responds to ping over RPC", async () => {
    const stub = env.QUEUE_ROOM.getByName("default");
    const result = await stub.ping();
    expect(result.ok).toBe(true);
    expect(typeof result.queue).toBe("string");
  });
});
