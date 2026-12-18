# Metha AI API

The REST API is versioned under `/api/v1/`.

## Documentation

- OpenAPI schema: `/api/schema/`
- Swagger UI: `/api/docs/`
- Health check: `/api/health/`

## Authentication

JWT bearer authentication is used:

```http
Authorization: Bearer <access-token>
```

Endpoints:

- `POST /api/v1/auth/register/`
- `POST /api/v1/auth/login/`
- `POST /api/v1/auth/logout/`
- `POST /api/v1/auth/token/refresh/`
- `GET /api/v1/auth/me/`
- `PATCH /api/v1/auth/me/`
- `POST /api/v1/auth/verify-email/`
- `POST /api/v1/auth/resend-verification/`
- `POST /api/v1/auth/password/reset/`
- `POST /api/v1/auth/password/reset/confirm/`

## Organizations

- `GET /api/v1/organizations/`
- `GET /api/v1/organizations/current/`
- `PATCH /api/v1/organizations/current/`
- `POST /api/v1/organizations/switch/`
- `GET /api/v1/organizations/team/`
- `POST /api/v1/organizations/team/invite/`
- `POST /api/v1/organizations/team/accept/`
- `PATCH /api/v1/organizations/team/{membership_id}/`
- `DELETE /api/v1/organizations/team/{membership_id}/`

## Billing

- `GET /api/v1/billing/plans/`
- `GET /api/v1/billing/subscription/`
- `POST /api/v1/billing/checkout/`
- `POST /api/v1/billing/checkout/verify/`
- `POST /api/v1/billing/cancel/`
- `GET /api/v1/billing/payments/`
- `GET /api/v1/billing/invoices/`
- `POST /api/v1/billing/webhooks/razorpay/`

## Instagram and webhooks

- `GET /api/v1/instagram/connect/`
- `GET /api/v1/instagram/callback/`
- `GET /api/v1/instagram/accounts/`
- `DELETE /api/v1/instagram/accounts/{id}/`
- `GET /api/v1/webhooks/instagram/`
- `POST /api/v1/webhooks/instagram/`

## Conversations

- `GET /api/v1/conversations/`
- `GET /api/v1/conversations/{id}/`
- `PATCH /api/v1/conversations/{id}/`
- `GET /api/v1/conversations/{id}/messages/`
- `POST /api/v1/conversations/{id}/messages/`
- `POST /api/v1/conversations/{id}/assign/`
- `POST /api/v1/conversations/{id}/takeover/`

## AI and automation

- `GET /api/v1/ai/settings/`
- `PATCH /api/v1/ai/settings/`
- `POST /api/v1/ai/suggest/`
- `GET /api/v1/automation/rules/`
- `POST /api/v1/automation/rules/`
- `PATCH /api/v1/automation/rules/{id}/`
- `DELETE /api/v1/automation/rules/{id}/`
- `GET /api/v1/automation/logs/`

## Knowledge and analytics

- `GET /api/v1/knowledge/`
- `POST /api/v1/knowledge/`
- `POST /api/v1/knowledge/upload/`
- `GET /api/v1/knowledge/{id}/`
- `PATCH /api/v1/knowledge/{id}/`
- `DELETE /api/v1/knowledge/{id}/`
- `GET /api/v1/analytics/overview/`
- `GET /api/v1/analytics/usage/`
- `GET /api/v1/analytics/conversations/`

## Administration and operations

- `GET /api/v1/admin/overview/`
- `GET /api/v1/admin/organizations/`
- `GET /api/v1/notifications/`
- `GET /api/v1/audit/logs/`

## Security conventions

- Organization-scoped resources must be accessed through the user's active organization.
- Staff-only routes require `is_staff` and explicit backend permission checks.
- Webhook endpoints verify provider signatures before processing.
- Never send tokens or payment secrets in frontend requests or API responses.
