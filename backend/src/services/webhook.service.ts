export class WebhookService {
    private readonly signupUrl = process.env.N8N_SIGNUP_WEBHOOK_URL;
    private readonly secret = process.env.N8N_WEBHOOK_SECRET;

    async notifySignup(payload: {
        name: string;
        email: string;
        businessId: number | string;
    }): Promise<void> {
        if (!this.signupUrl) return; // not configured, skip silently

        try {
            const response = await fetch(this.signupUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-API-Key": this.secret ?? "",
                },
                body: JSON.stringify({ event: "user.signup", ...payload }),
                signal: AbortSignal.timeout(5000), // don't hang if n8n is slow
            });
            if (!response.ok) {
                console.error(`n8n webhook failed with status ${response.status}`);
            }
        } catch (err) {
            // n8n being down must never break signup
            console.error("n8n webhook error:", err);
        }
    }
}