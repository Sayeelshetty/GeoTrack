
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.urls import reverse
from django.utils import timezone

from rest_framework import status
from rest_framework.test import APITestCase

from .models import UserLocation


User = get_user_model()


class LocationAPITests(APITestCase):

    def setUp(self):
        """
        Create a test user and authenticate the API test client.
        This keeps production JWT authentication enabled.
        """
        self.user = User.objects.create_user(
            username="testuser",
            password="TestPassword123!",
        )

        self.client.force_authenticate(user=self.user)

    # Test 1: Successfully create a location
    def test_create_location_successfully(self):
        response = self.client.post(
            reverse("create-location"),
            {
                "user_identifier": "intern_01",
                "latitude": 12.9716,
                "longitude": 77.5946,
                "accuracy": 15.2,
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["user_identifier"], "intern_01")
        self.assertEqual(UserLocation.objects.count(), 1)

    # Test 2: Round coordinates to six decimal places
    def test_coordinates_are_rounded_to_six_decimals(self):
        response = self.client.post(
            reverse("create-location"),
            {
                "user_identifier": "intern_01",
                "latitude": 12.9716123456789,
                "longitude": 77.5946123456789,
                "accuracy": 15.2,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
            response.data,
        )

        self.assertEqual(response.data["latitude"], "12.971612")
        self.assertEqual(response.data["longitude"], "77.594612")

    # Test 3: Reject invalid latitude
    def test_invalid_latitude_is_rejected(self):
        response = self.client.post(
            reverse("create-location"),
            {
                "user_identifier": "intern_01",
                "latitude": 100,
                "longitude": 77.5946,
                "accuracy": 15.2,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertIn("latitude", response.data)

    # Test 4: Reject invalid longitude
    def test_invalid_longitude_is_rejected(self):
        response = self.client.post(
            reverse("create-location"),
            {
                "user_identifier": "intern_01",
                "latitude": 12.9716,
                "longitude": 200,
                "accuracy": 15.2,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertIn("longitude", response.data)

    # Test 5: Reject negative GPS accuracy
    def test_negative_accuracy_is_rejected(self):
        response = self.client.post(
            reverse("create-location"),
            {
                "user_identifier": "intern_01",
                "latitude": 12.9716,
                "longitude": 77.5946,
                "accuracy": -10,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertIn("accuracy", response.data)

    # Test 6: Return latest location for each user
    def test_latest_locations_returns_latest_record_per_user(self):
        first = UserLocation.objects.create(
            user_identifier="intern_01",
            latitude=12.9716,
            longitude=77.5946,
        )

        second = UserLocation.objects.create(
            user_identifier="intern_01",
            latitude=12.9750,
            longitude=77.6000,
        )

        UserLocation.objects.create(
            user_identifier="intern_02",
            latitude=13.0000,
            longitude=77.7000,
        )

        now = timezone.now()

        UserLocation.objects.filter(pk=first.pk).update(
            timestamp=now - timedelta(minutes=5)
        )

        UserLocation.objects.filter(pk=second.pk).update(
            timestamp=now - timedelta(minutes=1)
        )

        response = self.client.get(reverse("latest-locations"))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)

        intern_01 = next(
            item
            for item in response.data
            if item["user_identifier"] == "intern_01"
        )

        self.assertEqual(str(intern_01["id"]), str(second.id))

    # Test 7: Require user identifier for history
    def test_location_history_requires_identifier(self):
        response = self.client.get(reverse("location-history"))

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertIn("error", response.data)

    # Test 8: Return history in chronological order
    def test_location_history_returns_chronological_records(self):
        first = UserLocation.objects.create(
            user_identifier="intern_01",
            latitude=12.9716,
            longitude=77.5946,
        )

        second = UserLocation.objects.create(
            user_identifier="intern_01",
            latitude=12.9750,
            longitude=77.6000,
        )

        now = timezone.now()

        UserLocation.objects.filter(pk=first.pk).update(
            timestamp=now - timedelta(minutes=5)
        )

        UserLocation.objects.filter(pk=second.pk).update(
            timestamp=now - timedelta(minutes=1)
        )

        response = self.client.get(
            reverse("location-history"),
            {"user_identifier": "intern_01"},
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)

        self.assertEqual(str(response.data[0]["id"]), str(first.id))
        self.assertEqual(str(response.data[1]["id"]), str(second.id))

    # Test 9: Unknown user returns empty history
    def test_unknown_user_returns_empty_history(self):
        response = self.client.get(
            reverse("location-history"),
            {"user_identifier": "unknown_user"},
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, [])
