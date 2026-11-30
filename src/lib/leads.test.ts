import { describe, expect, it } from "vitest";
import {
  MAILTO_MAX_LENGTH,
  buildClaimMailto,
  buildLeadPayload,
  formatAuditSummary,
  leadLogRequest,
} from "./leads";

describe("formatAuditSummary", () => {
  it("includes website, platform, totals, and stack", () => {
    const summary = formatAuditSummary({
      website: "example.com",
      platform: "shopify",
      estimated_monthly_total: 240,
      savings_1_yr: 1800,
      detected_stack: ["shopify", "klaviyo"],
      tycodes_payment_plan: "Vite-com",
    });
    expect(summary).toContain("Website: example.com");
    expect(summary).toContain("Platform: shopify");
    expect(summary).toContain("Estimated monthly total: $240");
    expect(summary).toContain("Savings (1yr): $1,800");
    expect(summary).toContain("Detected stack: shopify, klaviyo");
    expect(summary).toContain("Plan: Vite-com");
  });

  it("falls back when no figures are present", () => {
    expect(formatAuditSummary({})).toBe("No audit figures provided.");
  });
});

describe("buildClaimMailto", () => {
  it("uses the required subject and prefilled body", () => {
    const href = buildClaimMailto({
      email: "founder@example.com",
      phone: "555-0100",
      website: "example.com",
      auditSummary: "Platform: shopify",
    });
    expect(href.startsWith("mailto:audit@tycodes.dev?")).toBe(true);
    expect(href).toContain(`subject=${encodeURIComponent("Tycodes Audit Claim: example.com")}`);
    const body = decodeURIComponent(href.split("body=")[1]);
    expect(body).toContain("Email: founder@example.com");
    expect(body).toContain("Phone: 555-0100");
    expect(body).toContain("Website: example.com");
    expect(body).toContain("Platform: shopify");
  });

  it("stays within a safe mailto length by truncating the summary", () => {
    const href = buildClaimMailto({
      email: "founder@example.com",
      website: "example.com",
      auditSummary: "A".repeat(8000),
    });
    expect(href.length).toBeLessThanOrEqual(MAILTO_MAX_LENGTH);
    const body = decodeURIComponent(href.split("body=")[1]);
    expect(body).toContain("[truncated]");
  });
});

describe("leadLogRequest", () => {
  it("posts text/plain JSON with no-cors so the browser skips a preflight", () => {
    const payload = buildLeadPayload({
      email: "founder@example.com",
      phone: "555-0100",
      website: "example.com",
      sourcePage: "https://tycodes.dev/audit?domain=example.com",
      auditSummary: "Platform: shopify",
      honeypot: "",
    });
    const req = leadLogRequest("https://example.invalid/leads", payload);
    expect(req.method).toBe("POST");
    expect(req.mode).toBe("no-cors");
    expect(req.headers["Content-Type"]).toBe("text/plain");
    expect(req.keepalive).toBe(true);
    const body = JSON.parse(req.body);
    expect(body.email).toBe("founder@example.com");
    expect(body.phone).toBe("555-0100");
    expect(body.website).toBe("example.com");
    expect(body.source_page).toBe("https://tycodes.dev/audit?domain=example.com");
    expect(body.audit_summary).toContain("Platform: shopify");
    expect(body.honeypot).toBe("");
  });
});
