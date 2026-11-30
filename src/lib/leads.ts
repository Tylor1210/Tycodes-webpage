import { AUDIT_INBOX } from "@/lib/constants";

export const MAILTO_MAX_LENGTH = 1800;

export type LeadPayload = {
  email: string;
  phone: string;
  website: string;
  source_page: string;
  audit_summary: string;
  honeypot: string;
};

export type AuditSummaryInput = {
  website?: string;
  platform?: string;
  estimated_monthly_total?: number;
  savings_1_yr?: number;
  annual_savings_total?: number;
  totalWasteYr?: number;
  detected_stack?: string[];
  tycodes_payment_plan?: string;
};

function money(n: number): string {
  return "$" + Math.round(n).toLocaleString("en-US");
}

export function formatAuditSummary(input: AuditSummaryInput): string {
  const lines: string[] = [];
  if (input.website) lines.push(`Website: ${input.website}`);
  if (input.platform) lines.push(`Platform: ${input.platform}`);
  if (typeof input.estimated_monthly_total === "number") {
    lines.push(`Estimated monthly total: ${money(input.estimated_monthly_total)}`);
  }
  const savings = input.savings_1_yr ?? input.annual_savings_total ?? input.totalWasteYr;
  if (typeof savings === "number") {
    lines.push(`Savings (1yr): ${money(savings)}`);
  }
  if (input.tycodes_payment_plan) lines.push(`Plan: ${input.tycodes_payment_plan}`);
  if (input.detected_stack?.length) lines.push(`Detected stack: ${input.detected_stack.join(", ")}`);
  return lines.join("\n") || "No audit figures provided.";
}

export function buildLeadPayload(input: {
  email: string;
  phone?: string;
  website: string;
  sourcePage?: string;
  auditSummary: string;
  honeypot?: string;
}): LeadPayload {
  return {
    email: input.email.trim(),
    phone: (input.phone || "").trim(),
    website: input.website.trim(),
    source_page: input.sourcePage || "",
    audit_summary: input.auditSummary,
    honeypot: input.honeypot || "",
  };
}

export function buildClaimMailto(input: {
  email: string;
  phone?: string;
  website: string;
  auditSummary: string;
  to?: string;
}): string {
  const to = input.to || AUDIT_INBOX;
  const subject = `Tycodes Audit Claim: ${input.website || "unknown site"}`;
  const make = (body: string) =>
    `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  let body =
    `Email: ${input.email}\n` +
    `Phone: ${input.phone?.trim() || "None"}\n` +
    `Website: ${input.website}\n` +
    `\n` +
    `Audit summary:\n${input.auditSummary}`;

  let href = make(body);
  while (href.length > MAILTO_MAX_LENGTH && body.length > 40) {
    const trimBy = Math.max(40, href.length - MAILTO_MAX_LENGTH);
    body = body.slice(0, Math.max(40, body.length - trimBy)).replace(/\s+$/, "") + "\n[truncated]";
    href = make(body);
  }
  return href;
}

export function leadLogRequest(endpoint: string, payload: LeadPayload): {
  url: string;
  method: "POST";
  mode: RequestMode;
  headers: { "Content-Type": string };
  body: string;
  keepalive: boolean;
} {
  return {
    url: endpoint,
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "text/plain" },
    body: JSON.stringify(payload),
    keepalive: true,
  };
}

export function logLeadInBackground(
  payload: LeadPayload,
  fetchImpl: typeof fetch = fetch,
) {
  const endpoint = import.meta.env.VITE_LEADS_ENDPOINT as string | undefined;
  if (!endpoint) return;
  try {
    const req = leadLogRequest(endpoint, payload);
    void fetchImpl(req.url, {
      method: req.method,
      mode: req.mode,
      headers: req.headers,
      body: req.body,
      keepalive: req.keepalive,
    }).catch(() => {
      // The mailto path is the primary one; never block on this.
    });
  } catch {
    // Same: a logging failure must not stop the visitor from sending email.
  }
}

export function openMailto(href: string, assign?: (url: string) => void) {
  const go = assign ?? ((url: string) => {
    window.location.href = url;
  });
  go(href);
}
