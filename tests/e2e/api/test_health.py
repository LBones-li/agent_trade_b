"""
E2E API tests - Health and root endpoints
"""
import pytest


class TestHealth:
    """Basic availability checks"""

    def test_health(self, api_client):
        resp = api_client.get("/health")
        assert resp.status_code == 200
        data = resp.json()
        assert data["status"] == "healthy"

    def test_root(self, api_client):
        resp = api_client.get("/")
        assert resp.status_code == 200
