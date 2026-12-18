# Deploying to Render

The repository includes a Render Blueprint at `render.yaml`. It provisions the frontend, Django API, and Redis-compatible Key Value service. Configure `DATABASE_URL` with a PostgreSQL connection URL; the Blueprint does not provision PostgreSQL.

## Deploy

1. Push the repository to GitHub.
2. In Render, choose **New → Blueprint** and connect this repository.
3. Select the branch containing `render.yaml` and review the Blueprint resources. Check Render's current pricing before creating them.
4. Provide the prompted `DATABASE_URL` for PostgreSQL and the secrets for the Instagram Login App ID/secret, Meta App Secret, webhook verify token, and Anthropic API key. Render generates Django's secret key and the Fernet encryption key.
5. Create the Blueprint and wait for the services to finish their first deploy.

The frontend URL, CORS origin, and CSRF trusted origin are linked to Render's actual static-site URL in `render.yaml`, so generated `onrender.com` hostnames are supported automatically. `DJANGO_SETTINGS_MODULE` must remain `config.settings.production`; this keeps `DEBUG` disabled. If you created services manually instead of syncing the Blueprint, set `FRONTEND_URL`, `CORS_ALLOWED_ORIGINS`, and `DJANGO_CSRF_TRUSTED_ORIGINS` to the exact HTTPS frontend origin shown by Render, then redeploy the API.

## Meta settings

In the Meta Developer dashboard, register the OAuth redirect URI using your actual API service hostname:

```text
https://<your-api-host>.onrender.com/api/v1/instagram/callback/
```

Set the Instagram webhook callback URL to:

```text
https://<your-api-host>.onrender.com/api/v1/webhooks/instagram/
```

Use the same value for `INSTAGRAM_WEBHOOK_VERIFY_TOKEN` in Render and Meta. Set `INSTAGRAM_REDIRECT_URI` to the OAuth redirect URI above. Replace `<your-api-host>` with the API's actual public hostname from the Render dashboard.

The Instagram Login credentials belong in `INSTAGRAM_APP_ID` and `INSTAGRAM_APP_SECRET`. `META_APP_SECRET` is used to verify Meta webhook signatures. Never commit actual credentials or copy the local `.env` to GitHub.

## After deployment

- Confirm `https://instapilot-api.onrender.com/api/health/` returns HTTP 200.
- Create an admin account from the Render API service shell with `python manage.py createsuperuser`.
- Configure SMTP if users need to receive verification and password-reset emails; the development console email backend does not deliver email.
- Add and verify a custom domain later by updating the frontend/API origins and Meta callback URLs.

For Meta review requirements, Instagram account eligibility, messaging windows, and OAuth scopes, see `META_INSTAGRAM_SETUP.md`.
