export type ClaimPayload = {
    email?: unknown
    phone?: unknown
    domain?: unknown
    company_name?: unknown
    tier?: unknown
    savings?: unknown
    custom_notes?: unknown
    audit_data?: unknown
}

export type EmailEnv = {
    RESEND_API_KEY?: string
    MAILCHANNELS_API_KEY?: string
    CLAIM_FROM_EMAIL?: string
    CLAIM_FROM_NAME?: string
    CLAIM_TO_EMAIL?: string
}

export type SendResult = {
    ok: boolean
    status: number
    body: string
    provider: string
}

function asText(value: unknown): string {
    if (value == null) return ""
    if (typeof value === "string") return value
    if (typeof value === "number" || typeof value === "boolean") return String(value)
    return ""
}

function asAuditRecord(value: unknown): Record<string, unknown> {
    if (value && typeof value === "object" && !Array.isArray(value)) {
        return value as Record<string, unknown>
    }
    return {}
}

export function formatClaimEmail(payload: ClaimPayload): { subject: string; text: string } {
    const audit = asAuditRecord(payload.audit_data)
    const savings = asText(payload.savings) || asText(audit.savings_1_yr) || asText(audit.annual_savings_total)
    const tier = asText(payload.tier) || asText(audit.tycodes_payment_plan)
    const lines = [
        "New claim details:",
        "",
        `Email: ${asText(payload.email) || "(missing)"}`,
        `Phone: ${asText(payload.phone) || "None"}`,
        `Domain: ${asText(payload.domain) || "None"}`,
        `Company: ${asText(payload.company_name) || "None"}`,
        `Tier: ${tier || "None"}`,
        `Savings (1yr): ${savings === "" ? "None" : `$${savings}`}`,
        `Custom notes: ${asText(payload.custom_notes) || "None"}`,
        "",
        "Audit data:",
        JSON.stringify(audit, null, 2),
    ]
    return {
        subject: "New Tycodes Audit Claim",
        text: lines.join("\n"),
    }
}

function readBodyPreview(text: string): string {
    return text.slice(0, 1000)
}

async function postJson(
    fetchImpl: typeof fetch,
    url: string,
    headers: Record<string, string>,
    body: unknown,
): Promise<{ status: number; body: string }> {
    const response = await fetchImpl(url, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
    })
    return { status: response.status, body: await response.text() }
}

export async function sendClaimEmail(options: {
    payload: ClaimPayload
    env: EmailEnv
    fetchImpl?: typeof fetch
}): Promise<SendResult> {
    const fetchImpl = options.fetchImpl ?? fetch
    const fromEmail = options.env.CLAIM_FROM_EMAIL || "no-reply@tycodes.dev"
    const fromName = options.env.CLAIM_FROM_NAME || "Tycodes Auditor"
    const toEmail = options.env.CLAIM_TO_EMAIL || "audit@tycodes.dev"
    const content = formatClaimEmail(options.payload)

    if (options.env.RESEND_API_KEY) {
        const result = await postJson(
            fetchImpl,
            "https://api.resend.com/emails",
            {
                Authorization: `Bearer ${options.env.RESEND_API_KEY}`,
                "content-type": "application/json",
            },
            {
                from: `${fromName} <${fromEmail}>`,
                to: [toEmail],
                subject: content.subject,
                text: content.text,
            },
        )
        return {
            ok: result.status >= 200 && result.status < 300,
            status: result.status,
            body: readBodyPreview(result.body),
            provider: "resend",
        }
    }

    if (options.env.MAILCHANNELS_API_KEY) {
        const result = await postJson(
            fetchImpl,
            "https://api.mailchannels.net/tx/v1/send",
            {
                "content-type": "application/json",
                "X-Api-Key": options.env.MAILCHANNELS_API_KEY,
            },
            {
                personalizations: [{ to: [{ email: toEmail }] }],
                from: { email: fromEmail, name: fromName },
                subject: content.subject,
                content: [{ type: "text/plain", value: content.text }],
            },
        )
        return {
            ok: result.status >= 200 && result.status < 300,
            status: result.status,
            body: readBodyPreview(result.body),
            provider: "mailchannels",
        }
    }

    return {
        ok: false,
        status: 0,
        body: "No email provider configured. Set RESEND_API_KEY or MAILCHANNELS_API_KEY as a Worker secret.",
        provider: "none",
    }
}
