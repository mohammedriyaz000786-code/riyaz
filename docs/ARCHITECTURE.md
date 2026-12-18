# System architecture — Metha AI

## High-level

```
Browser (React SPA)
    │  HTTPS / WSS
    ▼
Nginx
    ├─ static frontend
    └─ reverse proxy
         ├─ Gunicorn/Daphne → Django (REST + Channels)
         └─ webhook paths (Meta, Razorpay)
                │
                ├─ PostgreSQL (system of record)
                ├─ Redis (cache, Celery broker, channel layer)
                └─ Celery workers + beat
                       ├─ Anthropic Claude API
                       ├─ Meta graph.instagram.com
                       └─ Razorpay API
```

## Tenancy

Every customer workspace is an `Organization`. Users join via `Membership` (owner, admin, agent, viewer). Tenant rows include `organization_id`. Access rules:

- REST: `OrganizationPermission` + queryset filters.
- Celery: tasks receive `organization_id` and re-load with filters; never trust client IDs alone.
- WebSockets: join only groups named `org.{id}.inbox` after membership check.
- Knowledge retrieval and analytics always filter by organization.

## Core domains

| App | Responsibility |
|-----|----------------|
| `accounts` | Users, email verification, password reset, JWT |
| `organizations` | Workspaces, members, invites, RBAC |
| `billing` | Plans, subscriptions, payments, invoices, providers |
| `instagram` | OAuth, accounts, send API client, token refresh |
| `webhooks` | Durable inbound events, signature verification |
| `conversations` | Threads, assignment, takeover, notes |
| `messages` | Message records, delivery state |
| `ai_engine` | Claude client, prompts, suggestion/generation |
| `automation` | Rules, modes, execution logs |
| `knowledge_base` | FAQs, documents, chunks, search |
| `analytics` | Aggregates for dashboards |
| `notifications` | Email and in-app notification dispatch |
| `audit_logs` | Security-relevant actions |

## Billing abstraction

`apps.billing.providers.base.BillingProvider` defines create_checkout, cancel, refund, parse_webhook. `RazorpayProvider` is the first implementation. Subscription state in PostgreSQL is the source of truth for entitlements; checkout callbacks never activate plans without signature verification or webhook confirmation.

## AI send pipeline

1. Webhook stored (`WebhookEvent`) then queued.
2. Message persisted; conversation upserted.
3. Automation evaluator runs (mode, takeover, keywords, entitlements).
4. If AI needed, Claude generates a candidate (never sent yet).
5. `SendPolicy` checks messaging window, plan limits, safety, account health.
6. AUTO: backend sends via Meta. SUGGEST: stored as suggestion. OFF: no AI send.

## Security

- Secrets only in environment variables.
- Instagram tokens encrypted (Fernet).
- Webhook HMAC verification (Meta `X-Hub-Signature-256`, Razorpay `X-Razorpay-Signature`).
- Prompt injection: untrusted Instagram text and documents are wrapped as data, not instructions.
- Admin conversation content restricted to staff with explicit permission flags.
