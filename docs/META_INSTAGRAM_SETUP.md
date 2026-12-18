# Official Meta Instagram setup

Metha AI uses **Instagram API with Instagram Login** (host `graph.instagram.com`), not Instagram Basic Display and not unofficial clients.

## Account eligibility

- Instagram **Professional** account (Business or Creator).
- Public professional accounts are required for Messaging API.
- Personal / private accounts cannot be used.
- Conversations start when a customer messages the professional account (Instagram messaging window rules apply).

## Create a Meta app

1. Open [Meta for Developers](https://developers.facebook.com/apps) and create an app.
2. Add the product **Instagram API with Instagram login**.
3. Note:
   - Meta App ID / App Secret (App settings → Basic)
   - Instagram App ID / Instagram App Secret (Instagram → API setup with Instagram login)
4. Add OAuth redirect URI:
   - Local: `http://localhost:8000/api/v1/instagram/callback/`
   - Production: `https://YOUR_DOMAIN/api/v1/instagram/callback/`
5. Request scopes:
   - `instagram_business_basic`
   - `instagram_business_manage_messages`
6. Configure webhooks:
   - Callback URL: `https://YOUR_DOMAIN/api/v1/webhooks/instagram/`
   - Verify token: same value as `INSTAGRAM_WEBHOOK_VERIFY_TOKEN`
   - Subscribe fields: `messages`, `messaging_postbacks`, `messaging_seen`, `message_reactions`

HTTPS is required for production webhooks. Use a tunnel (ngrok, Cloudflare Tunnel) only for local webhook testing.

## Access levels

- **Standard Access**: accounts you own/manage and add in the App Dashboard.
- **Advanced Access + App Review**: required to serve Instagram professional accounts you do not own.

Until App Review is approved, only test accounts work. The application will not bypass this.

## Token flow implemented in code

1. User starts connect → redirect to `https://www.instagram.com/oauth/authorize`
2. Meta redirects with `code`
3. Backend exchanges code at `https://api.instagram.com/oauth/access_token`
4. Backend exchanges short-lived token at `https://graph.instagram.com/access_token` (≈60 days)
5. Tokens stored encrypted; never sent to React
6. Celery refreshes tokens via `https://graph.instagram.com/refresh_access_token`
7. After connect, backend POSTs `/{ig-user-id}/subscribed_apps` for messaging fields

## Messaging window

Replies to user-initiated DMs are allowed within Meta’s standard messaging window (typically 24 hours from the last customer message). The send policy enforces this. Do not use policy-violating message tags.

## Environment variables

See `.env.example`: `INSTAGRAM_APP_ID`, `INSTAGRAM_APP_SECRET`, `INSTAGRAM_REDIRECT_URI`, `INSTAGRAM_WEBHOOK_VERIFY_TOKEN`, `META_APP_SECRET` (for `X-Hub-Signature-256`).
