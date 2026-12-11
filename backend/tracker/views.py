
from django.db.models import OuterRef, Subquery

from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import UserLocation
from .serializers import UserLocationSerializer


from rest_framework.decorators import (
    api_view,
    authentication_classes,
    permission_classes,
)
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status

from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError


# ==========================================================
# 1. POST - CREATE LOCATION
# ==========================================================

@api_view(["POST"])
def create_location(request):
    """
    Save a new user GPS location into PostgreSQL.

    Endpoint:
    POST /api/v1/locations/
    """

    serializer = UserLocationSerializer(data=request.data)

    if serializer.is_valid():
        location = serializer.save()

        return Response(
            UserLocationSerializer(location).data,
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# ==========================================================
# 2. GET - LATEST LOCATION FOR EACH USER
# ==========================================================

@api_view(["GET"])
def latest_locations(request):
    """
    Retrieve the latest location record for every user identifier.

    Endpoint:
    GET /api/v1/locations/latest/
    """

    latest_record = UserLocation.objects.filter(
        user_identifier=OuterRef("user_identifier")
    ).order_by("-timestamp", "-id")

    locations = UserLocation.objects.filter(
        id=Subquery(latest_record.values("id")[:1])
    ).order_by("user_identifier")

    serializer = UserLocationSerializer(
        locations,
        many=True
    )

    return Response(
        serializer.data,
        status=status.HTTP_200_OK
    )


# ==========================================================
# 3. GET - LOCATION HISTORY FOR A USER
# ==========================================================

@api_view(["GET"])
def location_history(request):
    """
    Retrieve chronological location history for a user.

    Endpoint:
    GET /api/v1/locations/history/?user_identifier=intern_01
    """

    user_identifier = request.query_params.get(
        "user_identifier", ""
    ).strip()

    if not user_identifier:
        return Response(
            {
                "error": "user_identifier query parameter is required."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    locations = UserLocation.objects.filter(
        user_identifier=user_identifier
    ).order_by("timestamp", "id")

    serializer = UserLocationSerializer(
        locations,
        many=True
    )

    return Response(
        serializer.data,
        status=status.HTTP_200_OK
    )


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def logout_view(request):
    refresh_token = request.data.get("refresh")

    if not refresh_token:
        return Response(
            {"detail": "Refresh token is required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        token = RefreshToken(refresh_token)
        token.blacklist()

        return Response(
            {"detail": "Refresh token revoked successfully."},
            status=status.HTTP_200_OK,
        )

    except TokenError:
        return Response(
            {"detail": "Invalid, expired, or already revoked refresh token."},
            status=status.HTTP_400_BAD_REQUEST,
        )
