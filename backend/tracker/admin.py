
from django.contrib import admin

from .models import UserLocation


@admin.register(UserLocation)
class UserLocationAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "user_identifier",
        "latitude",
        "longitude",
        "accuracy",
        "timestamp",
    )

    list_filter = (
        "user_identifier",
        "timestamp",
    )

    search_fields = (
        "user_identifier",
    )

    ordering = (
        "-timestamp",
    )

    date_hierarchy = "timestamp"

    readonly_fields = (
        "id",
        "timestamp",
    )

    list_per_page = 25
