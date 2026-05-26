"""
E2E API tests - Customer CRUD flow
"""
import pytest
from tests.e2e.utils.constants import TEST_CUSTOMER


class TestCustomerCRUD:
    """Customer lifecycle: create -> read -> update -> delete"""

    def test_create_customer(self, authed_client):
        resp = authed_client.post("/api/v1/customers", json=TEST_CUSTOMER)
        assert resp.status_code in (200, 201)
        data = resp.json()
        assert data["username"] == TEST_CUSTOMER["username"]
        # Store ID in pytest stash for dependent tests
        pytest.stash = getattr(pytest, 'stash', {})
        pytest.stash['customer_id'] = data.get("id")

    def test_list_customers(self, authed_client):
        resp = authed_client.get("/api/v1/customers")
        assert resp.status_code == 200
        data = resp.json()
        assert isinstance(data, (list, dict))

    def test_get_customer(self, authed_client):
        customer_id = getattr(pytest, 'stash', {}).get('customer_id')
        if not customer_id:
            pytest.skip("No customer created")
        resp = authed_client.get(f"/api/v1/customers/{customer_id}")
        assert resp.status_code == 200

    def test_update_customer(self, authed_client):
        customer_id = getattr(pytest, 'stash', {}).get('customer_id')
        if not customer_id:
            pytest.skip("No customer created")
        resp = authed_client.put(
            f"/api/v1/customers/{customer_id}",
            json={"company_name": "Updated Corp"},
        )
        assert resp.status_code == 200

    def test_delete_customer(self, authed_client):
        customer_id = getattr(pytest, 'stash', {}).get('customer_id')
        if not customer_id:
            pytest.skip("No customer created")
        resp = authed_client.delete(f"/api/v1/customers/{customer_id}")
        assert resp.status_code in (200, 204)
