import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { formatClaimEmail, sendClaimEmail } from "./claim-email"

describe("formatClaimEmail", () => {
    it("uses the fields the website actually posts", () => {
        const content = formatClaimEmail({
            email: "founder@example.com",
            phone: "555-0100",
            domain: "example.com",
            audit_data: { savings_1_yr: 2400, tycodes_payment_plan: "Vite-com" },
        })
        assert.equal(content.subject, "New Tycodes Audit Claim")
        assert.match(content.text, /Email: founder@example.com/)
        assert.match(content.text, /Phone: 555-0100/)
        assert.match(content.text, /Domain: example.com/)
        assert.match(content.text, /Savings \(1yr\): \$2400/)
        assert.match(content.text, /Tier: Vite-com/)
        assert.doesNotMatch(content.text, /undefined/)
    })
})

describe("sendClaimEmail", () => {
    it("fails loudly when no provider secret is set", async () => {
        const result = await sendClaimEmail({
            payload: { email: "founder@example.com" },
            env: {},
            fetchImpl: async () => {
                throw new Error("fetch should not be called")
            },
        })
        assert.equal(result.ok, false)
        assert.equal(result.provider, "none")
        assert.match(result.body, /No email provider configured/)
    })

    it("logs a failed provider response as not ok", async () => {
        const result = await sendClaimEmail({
            payload: { email: "founder@example.com", domain: "example.com" },
            env: { RESEND_API_KEY: "re_test" },
            fetchImpl: async () =>
                new Response("401 Authorization Required", { status: 401 }),
        })
        assert.equal(result.ok, false)
        assert.equal(result.status, 401)
        assert.equal(result.provider, "resend")
        assert.match(result.body, /401 Authorization Required/)
    })

    it("treats a 2xx provider response as success", async () => {
        const result = await sendClaimEmail({
            payload: { email: "founder@example.com" },
            env: { RESEND_API_KEY: "re_test" },
            fetchImpl: async () => new Response("{\"id\":\"ok\"}", { status: 200 }),
        })
        assert.equal(result.ok, true)
        assert.equal(result.status, 200)
        assert.equal(result.provider, "resend")
    })
})
