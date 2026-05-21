"""
E2E test conftest - shared fixtures for e2e tests
"""
import pytest
from tests.e2e.utils.api_client import APIClient
from tests.e2e.utils.constants import BASE_URL, TEST_ADMIN


@pytest.fixture(scope="session")
def api_client():
    """Session-scoped API client"""
    client = APIClient(BASE_URL)
    yield client
    client.close()


@pytest.fixture(scope="session")
def admin_token(api_client):
    """Get admin auth token for the test session"""
    resp = api_client.post("/api/v1/auth/login/json", json={
        "username": TEST_ADMIN["username"],
        "password": TEST_ADMIN["password"],
    })
    if resp.status_code == 200:
        data = resp.json()
        token = data.get("access_token") or data.get("token")
        api_client.set_auth(token)
        return token
    pytest.skip(f"Admin login failed: {resp.status_code} {resp.text}")


@pytest.fixture
def authed_client(api_client, admin_token):
    """API client with auth token set"""
    return api_client
