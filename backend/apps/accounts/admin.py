from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin

from .models import User


@admin.register(User)
class UserAdmin(DjangoUserAdmin):
    model = User
    list_display = ("email", "display_name", "is_staff", "email_verified_at")
    ordering = ("email",)
    fieldsets = DjangoUserAdmin.fieldsets + (("Metha AI", {"fields": ("display_name", "email_verified_at", "active_organization")}),)
    add_fieldsets = (
        (None, {"fields": ("email", "password1", "password2")}),
    )
