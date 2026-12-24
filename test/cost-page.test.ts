import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";

describe("cost calculator surfaces", () => {
  it("serves the calculate cost page", async () => {
    const { resetAdmin, setupAdmin } = await import("./helpers/admin-setup");
    await resetAdmin();
    await setupAdmin();
    const response = await exports.default.fetch(new Request("https://example.com/cost"));
    expect(response.status).toBe(200);
    const html = await response.text();
    expect(html).toContain("Calculate cost");
    expect(html).toContain("visitors");
    expect(html).toContain('href="/"');
    expect(html).toContain("nav-pill");
  });

  it("returns JSON estimates from the API", async () => {
    const response = await exports.default.fetch(
      new Request("https://example.com/api/cost-estimate?visitors=5000000&averageWaitSeconds=900"),
    );
    expect(response.status).toBe(200);
    const body = await response.json<{
      estimate: {
        totalUsd: number;
        workerRequests: number;
        dominantCost: string;
        pollingMode: string;
        heartbeatsPerVisitor: number;
      };
    }>();
    expect(body.estimate.pollingMode).toBe("adaptive");
    expect(body.estimate.heartbeatsPerVisitor).toBe(0);
    expect(body.estimate.workerRequests).toBeLessThan(465_000_000);
    expect(body.estimate.totalUsd).toBeGreaterThan(5);
    expect(body.estimate.totalUsd).toBeLessThan(100);
  });

  it("supports fixed polling mode for comparison", async () => {
    const response = await exports.default.fetch(
      new Request(
        "https://example.com/api/cost-estimate?visitors=5000000&averageWaitSeconds=900&pollingMode=fixed&pollIntervalSeconds=15&heartbeatIntervalSeconds=30",
      ),
    );
    expect(response.status).toBe(200);
    const body = await response.json<{
      estimate: { pollingMode: string; workerRequests: number };
    }>();
    expect(body.estimate.pollingMode).toBe("fixed");
    expect(body.estimate.workerRequests).toBe(465_000_000);
  });

  it("keeps the calculator off the landing page", async () => {
    const { resetAdmin, setupAdmin } = await import("./helpers/admin-setup");
    await resetAdmin();
    await setupAdmin();

    const response = await exports.default.fetch(new Request("https://example.com/"));
    expect(response.status).toBe(200);
    const html = await response.text();
    expect(html).toContain('href="/wait?queue=default&return=/demo"');
    expect(html).toContain('href="/admin"');
    expect(html).not.toContain('href="/cost"');
  });
});
