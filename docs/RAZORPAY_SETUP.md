# Razorpay billing setup

Metha AI treats PostgreSQL subscription records as the source of truth. Razorpay Checkout callbacks never activate a plan by themselves.

Official docs used:

- [Subscriptions integration](https://razorpay.com/docs/payments/subscriptions/integration-guide)
- [Subscription APIs](https://razorpay.com/docs/api/payments/subscriptions)
- [Webhook validation](https://razorpay.com/docs/webhooks/validate-test)
- [Subscription webhook events](https://razorpay.com/docs/webhooks/subscriptions)

## Dashboard configuration

1. Create a Razorpay account and activate Subscriptions.
2. Copy Key ID and Key Secret into `RAZORPAY_KEY_SECRET` / `RAZORPAY_KEY_ID`.
3. Create a webhook pointing to `https://YOUR_DOMAIN/api/v1/billing/webhooks/razorpay/`
4. Set a webhook secret (`RAZORPAY_WEBHOOK_SECRET`).
5. Subscribe at least:
   - `subscription.authenticated`
   - `subscription.activated`
   - `subscription.charged`
   - `subscription.pending`
   - `subscription.halted`
   - `subscription.cancelled`
   - `payment.failed`

## Signature rules implemented

**Checkout:** HMAC-SHA256 of `razorpay_payment_id|subscription_id` using the **server-stored** subscription id, not the id echoed by the client.

**Webhooks:** HMAC-SHA256 of the **raw** request body using the webhook secret; compared to `X-Razorpay-Signature`.

**Idempotency:** `x-razorpay-event-id` stored uniquely; duplicate events are acknowledged and skipped.

## Plans

Local `Plan` rows hold display prices and entitlements. Razorpay plan IDs are stored on `Plan.provider_plan_id`. After you create plans in Razorpay, paste those IDs into Django admin. Example INR prices are seed data only and remain editable.

## Cards

Card numbers and CVV are never stored. Razorpay hosts card collection.
