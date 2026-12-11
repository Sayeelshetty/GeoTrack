
from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse

from tracker.views import logout_view

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)


def api_home(request):
    return JsonResponse({
        "application": "GeoTrack",
        "message": "GeoTrack Backend API is running successfully.",
        "status": "online",
        "version": "1.0",
        "available_endpoints": {
            "admin": "/admin/",
            "create_location": "POST /api/v1/locations/",
            "latest_locations": "GET /api/v1/locations/latest/",
            "location_history": "GET /api/v1/locations/history/"
        }
    })


urlpatterns = [
    path("", api_home, name="api-home"),

    path("admin/", admin.site.urls),

    path(
        "api/v1/locations/",
        include("tracker.urls")
    ),

 path(
    "api/token/logout/",
    logout_view,
    name="token_logout",
),

    path(
    "api/token/",
    TokenObtainPairView.as_view(),
    name="token_obtain_pair",
),

path(
    "api/token/refresh/",
    TokenRefreshView.as_view(),
    name="token_refresh",
),

]
