
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP

from rest_framework import serializers

from .models import UserLocation


class RoundedCoordinateField(serializers.DecimalField):
    """
    Round incoming GPS coordinates to six decimal places
    before applying DecimalField precision validation.
    """

    def to_internal_value(self, data):
        try:
            coordinate = Decimal(str(data))

            if not coordinate.is_finite():
                self.fail("invalid")

            rounded_coordinate = coordinate.quantize(
                Decimal("0.000001"),
                rounding=ROUND_HALF_UP,
            )

        except (InvalidOperation, TypeError, ValueError):
            self.fail("invalid")

        return super().to_internal_value(rounded_coordinate)


class UserLocationSerializer(serializers.ModelSerializer):

    latitude = RoundedCoordinateField(
        max_digits=9,
        decimal_places=6,
    )

    longitude = RoundedCoordinateField(
        max_digits=9,
        decimal_places=6,
    )

    class Meta:
        model = UserLocation

        fields = [
            "id",
            "user_identifier",
            "latitude",
            "longitude",
            "accuracy",
            "timestamp",
        ]

        read_only_fields = [
            "id",
            "timestamp",
        ]

    def validate_user_identifier(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "User identifier cannot be empty."
            )

        return value

    def validate_latitude(self, value):
        if value < -90 or value > 90:
            raise serializers.ValidationError(
                "Latitude must be between -90 and 90."
            )

        return value

    def validate_longitude(self, value):
        if value < -180 or value > 180:
            raise serializers.ValidationError(
                "Longitude must be between -180 and 180."
            )

        return value

    def validate_accuracy(self, value):
        if value is not None and value < 0:
            raise serializers.ValidationError(
                "Accuracy cannot be negative."
            )

        return value
