from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient


class SavedSystemTests(TestCase):
    def test_private_crud_and_validation(self):
        users = get_user_model()
        owner = users.objects.create_user(email="owner@example.com", password="testpass123")
        other = users.objects.create_user(email="other@example.com", password="testpass123")
        client = APIClient()
        url = "/api/v1/me/systems/"
        self.assertEqual(client.get(url).status_code, 401)
        from apps.accounts.models import GarageVehicle
        foreign_vehicle = GarageVehicle.objects.create(customer=other, make="Toyota", model="Vitz", year=2020)
        client.force_authenticate(owner)
        draft = {"name": "My system", "vehicle": {"make": "Toyota", "model": "Axio", "year": "2016", "variant": ""},
                 "goal": "Deep Bass", "budget": "Need Expert Advice", "installation": ["Professional installation"],
                 "items": [], "notes": ""}
        self.assertEqual(client.post(url, {**draft, "garage_vehicle": foreign_vehicle.pk}, format="json").status_code, 400)
        self.assertEqual(client.post(url, {**draft, "existing_equipment": {"unknown": "x"}}, format="json").status_code, 400)
        response = client.post(url, {**draft, "existing_equipment": {"head_unit": "Factory"}, "installation_space": "Under seat"}, format="json")
        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual(response.data["existing_equipment"]["head_unit"], "Factory")
        detail = f'{url}{response.data["id"]}/'
        client.force_authenticate(other)
        self.assertEqual(client.get(url).data, [])
        self.assertEqual(client.get(detail).status_code, 404)
        self.assertEqual(client.delete(detail).status_code, 404)
        self.assertEqual(client.patch(detail, {"name": "Changed"}, format="json").status_code, 404)
        client.force_authenticate(owner)
        self.assertEqual(client.patch(detail, {"name": "Updated"}, format="json").status_code, 200)
        self.assertEqual(client.post(url, {**draft, "items": [{"slug": "missing", "quantity": -1}]}, format="json").status_code, 400)
        self.assertEqual(client.delete(detail).status_code, 204)

    def test_calculations_are_private_validated_and_deduplicated(self):
        from apps.services.models import SavedSystem
        users = get_user_model()
        owner = users.objects.create_user(email="calc-owner@example.com", password="testpass123")
        other = users.objects.create_user(email="calc-other@example.com", password="testpass123")
        system = SavedSystem.objects.create(customer=owner, name="Calculation test",
            vehicle={"make": "", "model": "", "year": "", "variant": ""}, goal="Daily Driver", budget="Need Expert Advice")
        url = f"/api/v1/me/systems/{system.pk}/calculations/"
        entry = {"kind": "Impedance network", "summary": "4 Ω and 4 Ω in parallel = 2 Ω"}
        client = APIClient()
        self.assertEqual(client.post(url, entry, format="json").status_code, 401)
        client.force_authenticate(other)
        self.assertEqual(client.post(url, entry, format="json").status_code, 404)
        client.force_authenticate(owner)
        self.assertEqual(client.post(url, {**entry, "kind": "Invalid"}, format="json").status_code, 400)
        self.assertEqual(client.post(url, {**entry, "summary": "x" * 1501}, format="json").status_code, 400)
        self.assertEqual(client.post(url, entry, format="json").status_code, 200)
        self.assertEqual(client.post(url, entry, format="json").data["calculations"], [entry])
        detail = client.get(f"/api/v1/me/systems/{system.pk}/")
        self.assertEqual(detail.data["calculations"], [entry])
        system.calculations = [{"kind": "Impedance network", "summary": str(i)} for i in range(20)]
        system.save()
        self.assertEqual(client.post(url, entry, format="json").status_code, 400)
