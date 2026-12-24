import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";
import { resetAdmin, setupAdmin } from "./helpers/admin-setup";

describe("waiting room and demo flow", () => {
  it("serves the first-run welcome page at /demo until setup is complete", async () => {
    await resetAdmin();
    const response = await exports.default.fetch(
      new Request("https://example.com/demo?queue=flow-demo"),
    );
    expect(response.status).toBe(200);
    expect(await response.text()).toContain("Welcome to TideGuard");
  });

  it("serves the waiting room HTML", async () => {
    await resetAdmin();
    await setupAdmin();
    const response = await exports.default.fetch(
      new Request("https://example.com/wait?queue=flow-demo&return=/demo"),
    );
    expect(response.status).toBe(200);
    const html = await response.text();
    expect(html).toContain("TideGuard");
    expect(html).toContain("You’re in line");
    expect(html).toContain("/join");
    expect(html).not.toContain("In queue");
  });

  it("does not expose showWaiting query override", async () => {
    await resetAdmin();
    await setupAdmin();
    const response = await exports.default.fetch(
      new Request("https://example.com/wait?queue=flow-demo&showWaiting=1"),
    );
    expect(response.status).toBe(200);
    const html = await response.text();
    // Depth UI follows branding only; query override removed.
    expect(html).not.toContain("showWaitingCount = true");
  });

  it("redirects unauthenticated demo visitors to the waiting room", async () => {
    await resetAdmin();
    await setupAdmin();
    const response = await exports.default.fetch(
      new Request("https://example.com/demo?queue=flow-demo", { redirect: "manual" }),
    );
    expect(response.status).toBe(302);
    const location = response.headers.get("location");
    expect(location).toContain("/wait");
    expect(location).toContain("queue=flow-demo");
  });

  it("allows access to the demo with a valid admission token cookie", async () => {
    await resetAdmin();
    await setupAdmin();
    const join = await exports.default.fetch(
      new Request("https://example.com/join", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ queue: "flow-granted", visitorId: "demo-user" }),
      }),
    );
    const body = await join.json<{ accessToken?: string; status: string }>();
    expect(body.status).toBe("admitted");
    expect(body.accessToken).toBeTypeOf("string");

    const demo = await exports.default.fetch(
      new Request("https://example.com/demo?queue=flow-granted", {
        headers: {
          cookie: `tg_access=${encodeURIComponent(body.accessToken!)}`,
        },
      }),
    );
    expect(demo.status).toBe(200);
    const html = await demo.text();
    expect(html).toContain("Admission works");
    expect(html).toContain("demo-user");
    expect(html).toContain("Open admin");
    expect(html).toContain("Cloudflare account");
    expect(html).not.toContain("Waiting room");
  });
});
