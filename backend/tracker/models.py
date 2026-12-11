
import uuid

from django.db import models


class UserLocation(models.Model):
    """
    Stores GPS location records submitted by users or devices.
    """

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    user_identifier = models.CharField(
        max_length=100,
        db_index=True
    )

    latitude = models.DecimalField(
        max_digits=9,
        decimal_places=6
    )

    longitude = models.DecimalField(
        max_digits=9,
        decimal_places=6
    )

    accuracy = models.FloatField(
        null=True,
        blank=True
    )

    timestamp = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        db_table = "user_locations"
        ordering = ["timestamp"]
        indexes = [
            models.Index(
                fields=["user_identifier", "timestamp"],
                name="loc_user_time_idx"
            )
        ]

    def __str__(self):
        return (
            f"{self.user_identifier} - "
            f"{self.latitude}, {self.longitude}"
        )
