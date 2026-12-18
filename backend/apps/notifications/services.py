from django.conf import settings
from django.core.mail import send_mail
from django.utils import timezone

from .models import Notification

TEMPLATES = {
    "email_verification": ("Verify your Metha AI email", "Confirm your email: {url}"),
    "password_reset": ("Reset your Metha AI password", "Reset password: {url}"),
    "trial_started": ("Your 30-day trial has started", "Trial started for {organization} ({days} days)."),
    "trial_reminder_7d": ("Your trial ends in 7 days", "Your Metha AI trial has {days} days remaining."),
    "trial_reminder_3d": ("Your trial ends in 3 days", "Your Metha AI trial has {days} days remaining."),
    "trial_expired": ("Your trial has expired", "Subscribe to keep automating {organization}."),
    "subscription_activated": ("Subscription activated", "Plan {plan} is now active."),
    "payment_failed": ("Payment failed", "Please update your payment method."),
    "team_invite": ("Team invitation", "Join {organization}. Token: {token}"),
    "instagram_disconnected": ("Instagram disconnected", "Reconnect your Instagram professional account."),
}


def queue_email(*, to: str, template: str, context: dict, organization=None):
    subject, body_tmpl = TEMPLATES.get(template, (template, str(context)))
    body = body_tmpl.format(**{k: context.get(k, "") for k in context})
    notification = Notification.objects.create(
        organization=organization,
        to_email=to,
        template=template,
        subject=subject,
        body=body,
        context=context,
    )
    from .tasks import deliver_notification

    deliver_notification.delay(str(notification.id))
    return notification


def deliver(notification: Notification):
    try:
        send_mail(
            notification.subject,
            notification.body,
            settings.DEFAULT_FROM_EMAIL,
            [notification.to_email],
            fail_silently=False,
        )
        notification.sent_at = timezone.now()
        notification.error = ""
        notification.save(update_fields=["sent_at", "error"])
    except Exception as exc:  # noqa: BLE001 — persist failure for ops
        notification.error = str(exc)
        notification.save(update_fields=["error"])
        raise
