
from django.urls import path
from . import views


urlpatterns = [
    path(
        "",
        views.create_location,
        name="create-location"
    ),

    path(
        "latest/",
        views.latest_locations,
        name="latest-locations"
    ),

    path(
        "history/",
        views.location_history,
        name="location-history"
    ),
]
